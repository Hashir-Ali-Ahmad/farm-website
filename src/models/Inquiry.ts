import mongoose, { Schema, model, models } from 'mongoose';

const InquirySchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: false },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

// Prevents model caching issues in development by deleting the model if it exists
// This ensures the new schema (with phone field) is applied without a server restart
if (process.env.NODE_ENV === 'development' && models.Inquiry) {
  delete models.Inquiry;
}

const Inquiry = models.Inquiry || model('Inquiry', InquirySchema);

export default Inquiry;
