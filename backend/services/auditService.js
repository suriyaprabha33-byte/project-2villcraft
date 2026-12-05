const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');

async function logAudit({
  req,
  actor = null,
  action,
  resourceType,
  resourceId = '',
  district = '',
  details = {},
  isDemo = false,
}) {
  try {
    const user = actor || req?.user;
    await AuditLog.create({
      actor: user?._id || null,
      actorName: user?.fullName || 'System',
      actorRole: user?.role || 'system',
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : '',
      district,
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress || '',
      isDemo,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit log:', err.message);
  }
}

async function createNotification({ recipient, title, message, type = 'system', link = '', isDemo = false }) {
  try {
    if (!recipient) return null;
    return await Notification.create({
      recipient,
      title,
      message,
      type,
      link,
      isDemo,
    });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', err.message);
    return null;
  }
}

module.exports = { logAudit, createNotification };
