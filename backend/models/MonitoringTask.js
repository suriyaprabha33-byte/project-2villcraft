const mongoose = require('mongoose');

const monitoringTaskSchema = new mongoose.Schema(
  {
    taskCode: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    district: { type: String, required: true, index: true },
    mandal: { type: String, default: '' },
    village: { type: String, default: '' },
    artisan: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan', default: null },
    scheduledDate: { type: Date, required: true, index: true },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: {
      type: String,
      enum: ['assigned', 'in_progress', 'completed', 'overdue'],
      default: 'assigned',
      index: true,
    },
    linkedReport: { type: mongoose.Schema.Types.ObjectId, ref: 'InspectionReport', default: null },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: 'MonitoringTasks' }
);

module.exports = mongoose.model('MonitoringTask', monitoringTaskSchema);
