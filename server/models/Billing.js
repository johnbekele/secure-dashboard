const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    items: [
      {
        description: { type: String, required: true },
        amount: { type: Number, required: true },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    netAmount: {
      type: Number,
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'partial'],
      default: 'unpaid',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'insurance', 'online'],
    },
    paidAt: Date,
    invoiceNumber: {
      type: String,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

billingSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const now = new Date();
    const dateStr =
      now.getFullYear().toString() +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0');

    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const count = await mongoose.model('Billing').countDocuments({
      createdAt: { $gte: startOfDay, $lt: endOfDay },
    });

    const seq = (count + 1).toString().padStart(4, '0');
    this.invoiceNumber = `INV-${dateStr}-${seq}`;
  }

  if (this.totalAmount !== undefined) {
    this.netAmount = this.totalAmount - (this.discount || 0) + (this.tax || 0);
  }

  next();
});

module.exports = mongoose.model('Billing', billingSchema);
