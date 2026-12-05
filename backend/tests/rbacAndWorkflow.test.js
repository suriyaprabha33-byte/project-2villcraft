process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_villcraft_verification';

const assert = require('assert');
const http = require('http');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDemoData } = require('../utils/seedDemoData');
const { app } = require('../server');

function request(server, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          const ct = res.headers['content-type'] || '';
          const parsed = ct.includes('application/json') ? JSON.parse(buf.toString('utf8')) : buf;
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function loginAs(server, email) {
  const res = await request(server, 'POST', '/api/auth/login', {
    email,
    password: 'VillCraft@2026',
  });
  assert.strictEqual(res.status, 200, `Login failed for ${email}`);
  return res.data.token;
}

async function runTests() {
  await connectDB();
  await seedDemoData();
  const server = app.listen(0);

  try {
    console.log('1. Testing all 6 role logins...');
    const [superToken, ddVizagToken, ddGodavariToken, adVizagToken, fmoToken, artisanToken, customerToken] =
      await Promise.all([
        loginAs(server, 'admin@villcraft.demo'),
        loginAs(server, 'dd.vizag@villcraft.demo'),
        loginAs(server, 'dd.godavari@villcraft.demo'),
        loginAs(server, 'ad.vizag@villcraft.demo'),
        loginAs(server, 'fmo.etikoppaka@villcraft.demo'),
        loginAs(server, 'artisan.etikoppaka@villcraft.demo'),
        loginAs(server, 'customer@villcraft.demo'),
      ]);

    console.log('2. Testing RBAC restrictions...');
    const custAdminRes = await request(server, 'GET', '/api/admin/overview', null, customerToken);
    assert.strictEqual(custAdminRes.status, 403, 'Customer must be blocked from admin overview');

    const artisanReportsRes = await request(server, 'GET', '/api/monitoring/reports', null, artisanToken);
    assert.strictEqual(artisanReportsRes.status, 403, 'Artisan must be blocked from monitoring reports');

    console.log('3. Testing district isolation (reports, analytics, officers)...');
    const ddGodavariReports = await request(server, 'GET', '/api/monitoring/reports', null, ddGodavariToken);
    assert.strictEqual(ddGodavariReports.status, 200);
    const hasVizagReport = ddGodavariReports.data.reports.some((r) => r.location.district === 'Visakhapatnam');
    assert.strictEqual(hasVizagReport, false, 'East Godavari DD must not see Visakhapatnam reports');

    const [superAnalytics, ddGodavariAnalytics, adVizagOfficers] = await Promise.all([
      request(server, 'GET', '/api/analytics/overview', null, superToken),
      request(server, 'GET', '/api/analytics/overview', null, ddGodavariToken),
      request(server, 'GET', '/api/admin/officers', null, adVizagToken),
    ]);
    assert.strictEqual(superAnalytics.status, 200);
    assert.strictEqual(ddGodavariAnalytics.status, 200);
    assert.ok(
      ddGodavariAnalytics.data.summary.totalSalesRevenue <= superAnalytics.data.summary.totalSalesRevenue,
      'District analytics revenue must be scoped to district artisans'
    );
    assert.strictEqual(adVizagOfficers.status, 200);
    assert.ok(
      adVizagOfficers.data.officers.every((o) => o.assignment?.district === 'Visakhapatnam'),
      'AD officers list must be scoped to assigned district'
    );

    console.log('4. Testing marketplace & honest Razorpay 503 guard...');
    const prodRes = await request(server, 'GET', '/api/marketplace/products');
    assert.strictEqual(prodRes.status, 200);
    assert.ok(prodRes.data.products.length >= 10, 'Seeded products should be listed');
    const firstProd = prodRes.data.products[0];

    const rzpRes = await request(
      server,
      'POST',
      '/api/orders',
      {
        items: [{ productId: firstProd._id, quantity: 1 }],
        shippingAddress: {
          fullName: 'Test User',
          phone: '9999999999',
          addressLine1: '10 Main Rd',
          city: 'Vizag',
          district: 'Visakhapatnam',
          state: 'Andhra Pradesh',
          pinCode: '530001',
        },
        paymentMethod: 'razorpay',
      },
      customerToken
    );
    assert.strictEqual(rzpRes.status, 503, 'Unconfigured Razorpay must return 503 instead of simulating payment');

    console.log('5. Testing COD order placement...');
    const codRes = await request(
      server,
      'POST',
      '/api/orders',
      {
        items: [{ productId: firstProd._id, quantity: 1 }],
        shippingAddress: {
          fullName: 'Test User',
          phone: '9999999999',
          addressLine1: '10 Main Rd',
          city: 'Vizag',
          district: 'Visakhapatnam',
          state: 'Andhra Pradesh',
          pinCode: '530001',
        },
        paymentMethod: 'cod',
      },
      customerToken
    );
    assert.strictEqual(codRes.status, 201);

    console.log('6. Testing multi-tier report workflow (FMO -> AD -> DD return -> FMO resubmit -> DD approve)...');
    const artisansRes = await request(server, 'GET', '/api/artisans/monitoring/list', null, fmoToken);
    const targetArtisan = artisansRes.data.artisans[0];

    const createRepRes = await request(
      server,
      'POST',
      '/api/monitoring/reports',
      {
        artisanId: targetArtisan._id,
        productionStatus: 'active_growing',
        numberOfWorkers: 5,
        machineryAndInfrastructure: 'Electric lathes operational',
        observations: 'Initial inspection test',
        recommendations: 'Provide packaging training',
        submitImmediately: true,
      },
      fmoToken
    );
    assert.strictEqual(createRepRes.status, 201);
    const reportId = createRepRes.data.report._id;

    // FMO cannot approve directly
    const fmoApprove = await request(
      server,
      'PATCH',
      `/api/monitoring/reports/${reportId}/review`,
      { decision: 'approve' },
      fmoToken
    );
    assert.strictEqual(fmoApprove.status, 403);

    // AD forwards to DD
    const adForward = await request(
      server,
      'PATCH',
      `/api/monitoring/reports/${reportId}/review`,
      { decision: 'forward_to_dd', remarks: 'Verified by AD' },
      adVizagToken
    );
    assert.strictEqual(adForward.status, 200);
    assert.strictEqual(adForward.data.report.status, 'under_review');

    // DD returns for correction
    const ddReturn = await request(
      server,
      'PATCH',
      `/api/monitoring/reports/${reportId}/review`,
      { decision: 'return_for_correction', remarks: 'Add tool serial numbers' },
      ddVizagToken
    );
    assert.strictEqual(ddReturn.status, 200);
    assert.strictEqual(ddReturn.data.report.status, 'returned_for_correction');

    // FMO resubmits
    const fmoResubmit = await request(
      server,
      'PUT',
      `/api/monitoring/reports/${reportId}/resubmit`,
      { observations: 'Added tool serial numbers', correctionNote: 'Updated', resubmit: true },
      fmoToken
    );
    assert.strictEqual(fmoResubmit.status, 200);
    assert.strictEqual(fmoResubmit.data.report.status, 'submitted');

    // AD forwards & DD approves
    await request(
      server,
      'PATCH',
      `/api/monitoring/reports/${reportId}/review`,
      { decision: 'forward_to_dd', remarks: 'Re-verified' },
      adVizagToken
    );
    const ddApprove = await request(
      server,
      'PATCH',
      `/api/monitoring/reports/${reportId}/review`,
      { decision: 'approve', remarks: 'Approved for district report' },
      ddVizagToken
    );
    assert.strictEqual(ddApprove.status, 200);
    assert.strictEqual(ddApprove.data.report.status, 'approved');

    console.log('7. Testing PDF and Excel exports...');
    const repPdf = await request(server, 'GET', `/api/monitoring/reports/${reportId}/pdf`, null, ddVizagToken);
    assert.strictEqual(repPdf.status, 200);
    assert.ok(repPdf.headers['content-type'].includes('application/pdf'));

    const analyticsPdf = await request(server, 'GET', '/api/analytics/export/pdf', null, superToken);
    assert.strictEqual(analyticsPdf.status, 200);
    assert.ok(analyticsPdf.headers['content-type'].includes('application/pdf'));

    const analyticsExcel = await request(server, 'GET', '/api/analytics/export/excel', null, superToken);
    assert.strictEqual(analyticsExcel.status, 200);
    assert.ok(analyticsExcel.headers['content-type'].includes('spreadsheetml'));

    console.log('ALL RBAC, MARKETPLACE, WORKFLOW & EXPORT TESTS PASSED!');
  } finally {
    server.close();
    await disconnectDB();
  }
}

runTests().catch((err) => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
