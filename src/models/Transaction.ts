import mongoose, { Schema, model, models } from 'mongoose';

const TransactionSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: false }, // Optional: General income might not have an order
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: false }, // Who made the payment (Optional if user deleted)
  customerName: { type: String }, // Snapshot
  customerEmail: { type: String }, // Snapshot
  amount: { type: Number, required: true },
  type: { 
    type: String, 
    enum: ['INCOME', 'REFUND', 'EXPENSE'], 
    default: 'INCOME' 
  },
  status: {
    type: String,
    enum: ['COMPLETED', 'PENDING', 'FAILED'],
    default: 'COMPLETED'
  },
  paymentMethod: {
    type: String,
    enum: ['CASH', 'BANK_TRANSFER', 'CARD', 'OTHER'],
    default: 'CASH'
  },
  reference: { type: String }, // For bank transaction IDs or notes
  date: { type: Date, default: Date.now }
}, { timestamps: true });

const Transaction = models.Transaction || model('Transaction', TransactionSchema);

export default Transaction;
