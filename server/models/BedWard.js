const mongoose = require('mongoose');

const bedWardSchema = new mongoose.Schema(
  {
    wardName: {
      type: String,
      required: [true, 'Ward name is required'],
      trim: true,
    },
    wardType: {
      type: String,
      enum: ['general', 'semi-private', 'private', 'icu'],
    },
    bedNumber: {
      type: String,
      required: [true, 'Bed number is required'],
    },
    floor: String,
    dailyRate: Number,
    isOccupied: {
      type: Boolean,
      default: false,
    },
    currentPatient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    admissionDate: Date,
    dischargeDate: Date,
  },
  {
    timestamps: true,
  }
);

bedWardSchema.index({ wardName: 1, bedNumber: 1 }, { unique: true });

module.exports = mongoose.model('BedWard', bedWardSchema);
