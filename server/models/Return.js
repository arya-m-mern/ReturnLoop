import mongoose from 'mongoose';

const returnSchema = new mongoose.Schema(
  {
    returnId: { type: String, required: true, unique: true },
    orderId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    productName: { type: String, required: true },
    reason: { type: String, required: true },
    description: { type: String, default: '' },
    returnDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Refunded'],
      default: 'Pending',
    },
    condition: {
      type: String,
      enum: ['Not Inspected', 'Good', 'Damaged'],
      default: 'Not Inspected',
    },
    inspectionStatus: {
      type: String,
      enum: ['Pending', 'Completed'],
      default: 'Pending',
    },
    refundStatus: {
      type: String,
      enum: ['Not Started', 'Processing', 'Completed', 'Rejected'],
      default: 'Not Started',
    },
    pickupStatus: {
      type: String,
      enum: [
        'Not Scheduled',
        'Scheduled',
        'Picked Up',
        'In Transit',
        'Delivered',
      ],
      default: 'Not Scheduled',
    },
    trackingId: { type: String, default: '' },
    pickupDate: { type: Date, default: null },
    deliveryDate: { type: Date, default: null },
    pickupPartner: { type: String, default: '' },
    pickupPersonName: { type: String, default: '' },
    pickupPersonPhone: { type: String, default: '' },
    deliveryPartner: { type: String, default: '' },
    deliveryPersonName: { type: String, default: '' },
    deliveryPersonPhone: { type: String, default: '' },
  },
  { timestamps: true }
);

const Return = mongoose.model('Return', returnSchema);

export default Return;
