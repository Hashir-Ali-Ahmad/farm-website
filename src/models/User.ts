import mongoose, { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String },
    email: { type: String, unique: true, required: true },
    emailVerified: { type: Date },
    image: { type: String },
    role: {
      type: String,
      enum: ["OWNER", "ADMIN", "WORKER", "WHOLESALE", "RETAIL"],
      default: "RETAIL",
    },
    status: {
      type: String,
      enum: ["ACTIVE", "BANNED"],
      default: "ACTIVE",
    },
  },
  { timestamps: true }
);

// Check if model exists before creating (for hot reload)
// Added status field update check
const User = models.User || model("User", UserSchema);

export default User;
