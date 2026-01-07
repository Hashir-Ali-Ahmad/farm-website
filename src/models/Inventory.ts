import mongoose, { Schema, model, models } from 'mongoose';

const InventorySchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, unique: true },
  quantity: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, default: 10 },
}, { timestamps: true });

const Inventory = models.Inventory || model('Inventory', InventorySchema);

export default Inventory;
