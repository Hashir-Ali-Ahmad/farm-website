import mongoose, { Schema, model, models } from 'mongoose';

const BulkOrderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    targetPrice: { type: Number }, // User might request a price or use wholesale price
  }],
  status: { 
    type: String, 
    enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'], 
    default: 'PENDING_APPROVAL' 
  },
  adminNotes: { type: String },
  customerNotes: { type: String },
}, { timestamps: true });

const BulkOrder = models.BulkOrder || model('BulkOrder', BulkOrderSchema);

export default BulkOrder;
