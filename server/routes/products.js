const router = require('express').Router();
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, brand, minPrice, maxPrice, search, sort, featured, page = 1, limit = 12 } = req.query;
    const query = {};
    if (category) query.category = category;
    if (brand) query.brand = new RegExp(brand, 'i');
    if (minPrice || maxPrice) query.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { brand: new RegExp(search, 'i') }, { tags: new RegExp(search, 'i') }];
    if (featured === 'true') query.isFeatured = true;

    const sortMap = { price_asc: { price: 1 }, price_desc: { price: -1 }, rating: { rating: -1 }, newest: { createdAt: -1 } };
    const sortQuery = sortMap[sort] || { createdAt: -1 };

    const total = await Product.countDocuments(query);
    const products = await Product.find(query).sort(sortQuery).skip((page - 1) * limit).limit(+limit);

    res.json({ products, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('reviews.user', 'name avatar');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/products (admin)
router.post('/', protect, admin, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/products/:id (admin)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/products/:id (admin)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/products/:id/reviews
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed' });
    product.reviews.push({ user: req.user._id, name: req.user.name, rating: +rating, comment });
    await product.save();
    res.status(201).json({ message: 'Review added' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/seed/data (dev only — seed sample products)
router.post('/seed/data', async (req, res) => {
  try {
    await Product.deleteMany();
    const sampleProducts = [
      { name: 'IronStack ISO-Whey', description: "The core of your recovery. Ultra-filtered whey protein isolate with 24g of protein per serving.", price: 2999, category: 'protein', brand: 'IronStack', flavor: ['Chocolate', 'Vanilla', 'Strawberry'], weight: '2kg', servings: 74, images: ['/images/products/whey.png'], stock: 150, isFeatured: true, isBestseller: true, rating: 4.8, numReviews: 1200, tags: ['whey', 'protein', 'muscle'], nutritionFacts: { calories: 120, protein: 24, carbs: 3, fat: 1, sugar: 1 } },
      { name: 'IronStack Pure Creatine', description: 'Pure micronized creatine monohydrate for maximum strength and power output.', price: 999, category: 'creatine', brand: 'IronStack', flavor: ['Unflavored'], weight: '300g', servings: 60, images: ['/images/products/creatine.png'], stock: 200, isFeatured: true, isBestseller: true, rating: 4.9, numReviews: 800, tags: ['creatine', 'strength', 'power'], nutritionFacts: { calories: 0, protein: 0, carbs: 0, fat: 0 } },
      { name: 'IronStack Ignite Pre', description: 'Explosive energy, focus and pumps. Fueled by caffeine, beta-alanine and citrulline.', price: 1799, category: 'pre-workout', brand: 'IronStack', flavor: ['Watermelon', 'Blue Raspberry', 'Cherry Limeade'], weight: '300g', servings: 30, images: ['/images/products/preworkout.png'], stock: 80, isFeatured: true, rating: 4.6, numReviews: 340, tags: ['pre-workout', 'energy', 'focus'], nutritionFacts: { calories: 5, protein: 0, carbs: 1, fat: 0 } },
      { name: 'IronStack Bulk 3000', description: 'High-calorie mass gainer with 50g protein and 250g carbs per serving for serious bulking.', price: 3499, category: 'protein', brand: 'IronStack', flavor: ['Chocolate', 'Vanilla', 'Banana'], weight: '5kg', servings: 16, images: ['/images/products/massgainer.png'], stock: 60, rating: 4.4, numReviews: 210, tags: ['mass gainer', 'bulking', 'calories'], nutritionFacts: { calories: 1250, protein: 50, carbs: 252, fat: 4.5 } },
      { name: 'IronStack Recover BCAA', description: 'Essential branched-chain amino acids to support muscle recovery and reduce soreness.', price: 1299, category: 'amino-acids', brand: 'IronStack', flavor: ['Watermelon', 'Grape', 'Mango'], weight: '400g', servings: 30, images: ['/images/products/bcaa.png'], stock: 120, isFeatured: true, rating: 4.7, numReviews: 560, tags: ['bcaa', 'recovery', 'amino'], nutritionFacts: { calories: 10, protein: 5, carbs: 0, fat: 0 } },
      { name: 'IronStack Vita-Flow', description: 'Complete multivitamin with 23 essential vitamins and minerals for overall health.', price: 799, category: 'vitamins', brand: 'IronStack', flavor: ['Unflavored'], images: ['https://images.unsplash.com/photo-1550572017-edd951b55104?w=800'], stock: 300, isBestseller: true, rating: 4.5, numReviews: 430, tags: ['vitamins', 'health', 'immunity'], nutritionFacts: { calories: 0 } },
      { name: 'IronStack Shred', description: 'Advanced thermogenic formula to boost metabolism and accelerate fat loss.', price: 1599, category: 'fat-burner', brand: 'IronStack', flavor: ['Unflavored'], servings: 60, images: ['https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800'], stock: 90, rating: 4.3, numReviews: 190, tags: ['fat burner', 'weight loss', 'thermogenic'], nutritionFacts: { calories: 5 } },
      { name: 'IronStack Omega-Pure', description: 'Ultra-pure fish oil with 2400mg EPA+DHA per serving for heart and joint health.', price: 899, category: 'vitamins', brand: 'IronStack', images: ['https://images.unsplash.com/photo-1607619662634-3ac55ec0e216?w=800'], stock: 250, rating: 4.6, numReviews: 320, tags: ['omega-3', 'fish oil', 'heart'], nutritionFacts: { calories: 10, fat: 1 } },
    ];
    const products = await Product.insertMany(sampleProducts);
    res.json({ message: `${products.length} products seeded`, products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
