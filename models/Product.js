const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  nameAr: { type: String, trim: true },
  description: { type: String, required: true },
  descriptionAr: { type: String },
  price: { type: Number, required: true },
  oldPrice: { type: Number },
  category: { type: String, required: true, enum: ['men-watches', 'women-watches', 'accessories', 'silver'] },
  images: [{ type: String }],
  colors: [{ name: String, hex: String }],
  sizes: [{ type: String }],
  stock: { type: Number, default: 100 },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: true },
  tags: [{ type: String }],
  brand: { type: String },
  material: { type: String },
  gender: { type: String, enum: ['men', 'women', 'unisex'] },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
