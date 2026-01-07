import mongoose, { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
  name: { type: String },
  email: { type: String, unique: true, required: true },
  emailVerified: { type: Date },
  image: { type: String },
  role: { 
    type: String, 
    enum: ['ADMIN', 'WHOLESALE', 'RETAIL'], 
    default: 'RETAIL' 
  },
}, { timestamps: true });

// Check if model exists before creating (for hot reload)
const User = models.User || model('User', UserSchema);

export default User;
