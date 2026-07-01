const mongoose = require('mongoose');

const labReportSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    testName: {
      type: String,
      required: [true, 'Test name is required'],
    },
    testCategory: String,
    results: [
      {
        parameter: String,
        value: String,
        unit: String,
        normalRange: String,
        status: {
          type: String,
          enum: ['normal', 'abnormal', 'critical'],
        },
      },
    ],
    overallStatus: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    notes: String,
    reportDate: Date,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('LabReport', labReportSchema);
