const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Order = require('../models/Order');
const InspectionReport = require('../models/InspectionReport');
const Village = require('../models/Village');
const { ROLES } = require('../config/constants');
const { asyncHandler } = require('../middleware/errorHandler');
const { buildAreaScopeFilter } = require('../middleware/auth');
const { generateDistrictAnalyticsPDF, generateExcelWorkbook } = require('../services/exportService');

function resolveAnalyticsScope(req) {
  if (req.user.role === ROLES.SUPER_ADMIN) {
    const { district, mandal } = req.query;
    const artisanScope = {};
    const reportScope = {};
    const productScope = {};
    if (district) {
      artisanScope['address.district'] = district;
      reportScope['location.district'] = district;
      productScope['location.district'] = district;
    }
    if (mandal) {
      artisanScope['address.mandal'] = mandal;
      reportScope['location.mandal'] = mandal;
      productScope['location.mandal'] = mandal;
    }
    return { artisanScope, reportScope, productScope, scopeLabel: district || 'All Districts' };
  }

  const artisanScope = buildAreaScopeFilter(req);
  const reportScope = buildAreaScopeFilter(req, {
    district: 'location.district',
    mandal: 'location.mandal',
    village: 'location.village',
  });
  const productScope = buildAreaScopeFilter(req, {
    district: 'location.district',
    mandal: 'location.mandal',
    village: 'location.village',
  });

  return {
    artisanScope,
    reportScope,
    productScope,
    scopeLabel: req.assignment?.district || 'Assigned Area',
  };
}

const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const { artisanScope, reportScope, productScope, scopeLabel } = resolveAnalyticsScope(req);

  const [
    artisansByDistrict,
    artisansByMandal,
    artisansByVillage,
    artisansByCategory,
    productionStatusStats,
    reportsByStatus,
    officerActivity,
    schemeStats,
    totalProducts,
    villages,
    artisansList,
  ] = await Promise.all([
    Artisan.aggregate([
      { $match: artisanScope },
      {
        $group: {
          _id: '$address.district',
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'approved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'pending'] }, 1, 0] } },
          workers: { $sum: '$craftInfo.workerCount' },
        },
      },
      { $project: { name: '$_id', total: 1, approved: 1, pending: 1, workers: 1, _id: 0 } },
    ]),
    Artisan.aggregate([
      { $match: artisanScope },
      {
        $group: {
          _id: '$address.mandal',
          district: { $first: '$address.district' },
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'approved'] }, 1, 0] } },
          workers: { $sum: '$craftInfo.workerCount' },
        },
      },
      { $project: { name: '$_id', district: 1, total: 1, approved: 1, workers: 1, _id: 0 } },
    ]),
    Artisan.aggregate([
      { $match: artisanScope },
      {
        $group: {
          _id: '$address.village',
          mandal: { $first: '$address.mandal' },
          district: { $first: '$address.district' },
          total: { $sum: 1 },
          workers: { $sum: '$craftInfo.workerCount' },
        },
      },
      { $project: { name: '$_id', mandal: 1, district: 1, total: 1, workers: 1, _id: 0 } },
    ]),
    Artisan.aggregate([
      { $match: artisanScope },
      {
        $group: {
          _id: '$craftInfo.categoryName',
          count: { $sum: 1 },
          workers: { $sum: '$craftInfo.workerCount' },
        },
      },
      { $project: { name: '$_id', count: 1, workers: 1, _id: 0 } },
      { $sort: { count: -1 } },
    ]),
    InspectionReport.aggregate([
      { $match: reportScope },
      { $group: { _id: '$productionStatus', count: { $sum: 1 }, workers: { $sum: '$numberOfWorkers' } } },
      { $project: { status: '$_id', count: 1, workers: 1, _id: 0 } },
    ]),
    InspectionReport.aggregate([
      { $match: reportScope },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { status: '$_id', count: 1, _id: 0 } },
    ]),
    InspectionReport.aggregate([
      { $match: reportScope },
      {
        $group: {
          _id: '$officerName',
          designation: { $first: '$designation' },
          reportsCount: { $sum: 1 },
          approvedCount: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
        },
      },
      { $project: { officerName: '$_id', designation: 1, reportsCount: 1, approvedCount: 1, _id: 0 } },
    ]),
    Artisan.aggregate([
      { $match: artisanScope },
      {
        $project: {
          district: '$address.district',
          enrolledCount: { $size: { $ifNull: ['$schemesEnrolled', []] } },
          infrastructureNeeds: 1,
        },
      },
      {
        $group: {
          _id: null,
          enrolledArtisans: { $sum: { $cond: [{ $gt: ['$enrolledCount', 0] }, 1, 0] } },
          totalArtisans: { $sum: 1 },
        },
      },
    ]),
    Product.countDocuments(productScope),
    Village.find(req.user.role !== ROLES.SUPER_ADMIN && req.assignment?.district ? { districtName: req.assignment.district } : {}).lean(),
    Artisan.find(artisanScope).select('fullName registrationCode address craftInfo verificationStatus infrastructureNeeds').lean(),
  ]);

  const scopedArtisanIds = artisansList.map((a) => a._id);
  const isGlobalScope = req.user.role === ROLES.SUPER_ADMIN && !req.query.district && !req.query.mandal;
  const orderFilter = isGlobalScope ? {} : { 'items.artisan': { $in: scopedArtisanIds } };
  const scopedOrders = await Order.find(orderFilter).sort({ createdAt: 1 }).lean();

  const monthlyMap = {};
  let totalSalesRevenue = 0;
  const scopedIdSet = new Set(scopedArtisanIds.map((id) => id.toString()));

  scopedOrders.forEach((o) => {
    const orderAmountInScope = isGlobalScope
      ? o.totalAmount
      : o.items
          .filter((i) => scopedIdSet.has(i.artisan.toString()))
          .reduce((sum, i) => sum + i.lineTotal, 0);

    totalSalesRevenue += orderAmountInScope;
    const key = new Date(o.createdAt).toLocaleString('en-US', { month: 'short', year: 'numeric' });
    if (!monthlyMap[key]) monthlyMap[key] = { month: key, revenue: 0, orders: 0 };
    monthlyMap[key].revenue += orderAmountInScope;
    monthlyMap[key].orders += 1;
  });

  const infraList = artisansList.flatMap((a) =>
    (a.infrastructureNeeds || []).map((need) => ({
      artisan: a.fullName,
      village: a.address.village,
      district: a.address.district,
      need,
    }))
  );

  res.json({
    success: true,
    scopeLabel,
    summary: {
      totalArtisans: artisansList.length,
      verifiedArtisans: artisansList.filter((a) => a.verificationStatus === 'approved').length,
      pendingArtisans: artisansList.filter((a) => a.verificationStatus === 'pending').length,
      totalWorkers: artisansList.reduce((sum, a) => sum + (a.craftInfo?.workerCount || 1), 0),
      totalProducts,
      totalOrders: scopedOrders.length,
      totalSalesRevenue,
      schemeEnrolledArtisans: schemeStats[0]?.enrolledArtisans || 0,
    },
    charts: {
      artisansByDistrict,
      artisansByMandal,
      artisansByVillage,
      artisansByCategory,
      productionStatusStats,
      reportsByStatus,
      salesTrend: Object.values(monthlyMap),
    },
    officerActivity,
    infrastructureNeeds: infraList,
    mapMarkers: villages.map((v) => ({
      id: v._id,
      name: v.name,
      mandal: v.mandalName,
      district: v.districtName,
      primaryCrafts: v.primaryCrafts,
      coordinates: v.coordinates,
    })),
  });
});

const exportAnalyticsPdf = asyncHandler(async (req, res) => {
  const { artisanScope, reportScope, scopeLabel } = resolveAnalyticsScope(req);
  const [artisans, reports] = await Promise.all([
    Artisan.find(artisanScope).lean(),
    InspectionReport.find(reportScope).lean(),
  ]);

  const buffer = await generateDistrictAnalyticsPDF({
    title: 'VillCraft Handicrafts Development & Monitoring Report',
    district: scopeLabel,
    generatedBy: `${req.user.fullName} (${req.user.role.replace(/_/g, ' ')})`,
    summary: {
      'Total Artisans': artisans.length,
      'Verified Artisans': artisans.filter((a) => a.verificationStatus === 'approved').length,
      'Pending Verifications': artisans.filter((a) => a.verificationStatus === 'pending').length,
      'Total Craft Workers': artisans.reduce((s, a) => s + (a.craftInfo?.workerCount || 1), 0),
      'Total Inspection Reports': reports.length,
      'Approved Reports': reports.filter((r) => r.status === 'approved').length,
    },
    rows: artisans.map((a) => ({
      RegID: a.registrationCode,
      Artisan: a.fullName,
      Village: a.address.village,
      Mandal: a.address.mandal,
      Craft: a.craftInfo.categoryName,
      Workers: a.craftInfo.workerCount,
      Status: a.verificationStatus,
    })),
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="VillCraft-Development-Report.pdf"`);
  res.send(buffer);
});

const exportAnalyticsExcel = asyncHandler(async (req, res) => {
  const { artisanScope, reportScope } = resolveAnalyticsScope(req);
  const [artisans, reports] = await Promise.all([
    Artisan.find(artisanScope).lean(),
    InspectionReport.find(reportScope).lean(),
  ]);
  const isGlobalScope = req.user.role === ROLES.SUPER_ADMIN && !req.query.district && !req.query.mandal;
  const scopedIds = artisans.map((a) => a._id);
  const orders = await Order.find(isGlobalScope ? {} : { 'items.artisan': { $in: scopedIds } }).lean();

  const buffer = await generateExcelWorkbook([
    {
      name: 'Artisans Directory',
      columns: [
        { header: 'Registration ID', key: 'code', width: 20 },
        { header: 'Artisan Name', key: 'name', width: 25 },
        { header: 'District', key: 'district', width: 18 },
        { header: 'Mandal', key: 'mandal', width: 18 },
        { header: 'Village', key: 'village', width: 18 },
        { header: 'Craft Category', key: 'craft', width: 26 },
        { header: 'Workers', key: 'workers', width: 10 },
        { header: 'Status', key: 'status', width: 16 },
      ],
      rows: artisans.map((a) => ({
        code: a.registrationCode,
        name: a.fullName,
        district: a.address.district,
        mandal: a.address.mandal,
        village: a.address.village,
        craft: a.craftInfo.categoryName,
        workers: a.craftInfo.workerCount,
        status: a.verificationStatus,
      })),
    },
    {
      name: 'Inspection Reports',
      columns: [
        { header: 'Report ID', key: 'reportId', width: 20 },
        { header: 'Artisan', key: 'artisan', width: 24 },
        { header: 'District', key: 'district', width: 18 },
        { header: 'Village', key: 'village', width: 18 },
        { header: 'Officer', key: 'officer', width: 24 },
        { header: 'Production Status', key: 'prodStatus', width: 18 },
        { header: 'Approval Status', key: 'status', width: 22 },
      ],
      rows: reports.map((r) => ({
        reportId: r.reportId,
        artisan: r.artisanName,
        district: r.location.district,
        village: r.location.village,
        officer: r.officerName,
        prodStatus: r.productionStatus,
        status: r.status,
      })),
    },
    {
      name: 'Orders & Sales',
      columns: [
        { header: 'Order Number', key: 'orderNumber', width: 22 },
        { header: 'Total INR', key: 'totalAmount', width: 14 },
        { header: 'Payment Method', key: 'paymentMethod', width: 16 },
        { header: 'Payment Status', key: 'paymentStatus', width: 16 },
        { header: 'Order Status', key: 'orderStatus', width: 16 },
      ],
      rows: orders.map((o) => ({
        orderNumber: o.orderNumber,
        totalAmount: o.totalAmount,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
      })),
    },
  ]);

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', 'attachment; filename="VillCraft-Analytics.xlsx"');
  res.send(buffer);
});

module.exports = {
  getAnalyticsOverview,
  exportAnalyticsPdf,
  exportAnalyticsExcel,
};
