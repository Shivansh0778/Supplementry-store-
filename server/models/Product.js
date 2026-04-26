const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true }
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: null },
  category: {
    type: String,
    required: true,
    enum: ['protein', 'creatine', 'pre-workout', 'vitamins', 'amino-acids', 'fat-burner', 'recovery', 'bundles']
  },
  brand: { type: String, required: true },
  flavor: [{ type: String }],
  weight: { type: String },
  servings: { type: Number },
  images: [{ type: String }],
  stock: { type: Number, required: true, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isBestseller: { type: Boolean, default: false },
  reviews: [reviewSchema],
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  tags: [{ type: String }],
  freeGift: { type: String, default: null },
  nutritionFacts: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    fiber: Number,
    sugar: Number
  }
}, { timestamps: true });

// Update rating when reviews change
productSchema.pre('save', function (next) {
  if (this.reviews.length > 0) {
    this.numReviews = this.reviews.length;
    this.rating = this.reviews.reduce((acc, r) => acc + r.rating, 0) / this.reviews.length;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
