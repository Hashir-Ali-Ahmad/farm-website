import mongoose, { Schema, model, models } from 'mongoose';

const InquirySchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

const Inquiry = models.Inquiry || model('Inquiry', InquirySchema);

export default Inquiry;
