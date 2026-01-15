import mongoose, { Schema, model, models } from "mongoose";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    category: {
      type: String,
      enum: ["poultry", "goat", "cow"],
      required: true,
    },
    price: { type: Number, required: true }, // Retail price
    wholesalePrice: { type: Number }, // Optional distinct price
    unit: { type: String, default: "kg" }, // e.g. kg, piece
    moq: { type: Number, default: 1 }, // Minimum Order Quantity
    image: { type: String },
    salesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Product = models.Product || model("Product", ProductSchema);

export default Product;
