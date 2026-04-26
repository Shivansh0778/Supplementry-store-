const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const Product = require('./models/Product');

const sampleProducts = [
  // === PROTEIN ===
  { name: 'IronStack ISO-Whey', description: "The core of your recovery. Ultra-filtered whey protein isolate with 24g of protein per serving.", price: 2999, category: 'protein', brand: 'IronStack', flavor: ['Chocolate', 'Vanilla', 'Strawberry'], weight: '2kg', servings: 74, images: ['/images/products/whey.png'], stock: 150, isFeatured: true, isBestseller: true, rating: 4.8, numReviews: 1200, tags: ['whey', 'protein', 'muscle'], freeGift: 'Free Shaker Sipper', nutritionFacts: { calories: 120, protein: 24, carbs: 3, fat: 1, sugar: 1 } },
  { name: 'IronStack Bulk 3000', description: 'High-calorie mass gainer with 50g protein and 250g carbs per serving for serious bulking.', price: 3499, category: 'protein', brand: 'IronStack', flavor: ['Chocolate', 'Vanilla', 'Banana'], weight: '5kg', servings: 16, images: ['/images/products/massgainer.png'], stock: 60, rating: 4.4, numReviews: 210, tags: ['mass gainer', 'bulking', 'calories'], freeGift: 'Free Gym Sipper', nutritionFacts: { calories: 1250, protein: 50, carbs: 252, fat: 4.5 } },
  { name: 'IronStack Night Casein', description: 'Slow-release micellar casein for overnight muscle recovery. 25g protein per serving keeps you fueled for 8 hours.', price: 2499, category: 'protein', brand: 'IronStack', flavor: ['Chocolate', 'Vanilla', 'Cookies & Cream'], weight: '1.5kg', servings: 45, images: ['/images/products/casein.png'], stock: 100, rating: 4.5, numReviews: 380, tags: ['casein', 'protein', 'night recovery'], nutritionFacts: { calories: 130, protein: 25, carbs: 4, fat: 1.5, sugar: 2 } },
  { name: 'IronStack Plant Protein', description: 'Premium vegan plant-based protein with pea, brown rice & quinoa blend. 22g complete protein per scoop. Organic & Dairy Free.', price: 1999, category: 'protein', brand: 'IronStack', flavor: ['Chocolate', 'Vanilla', 'Mango'], weight: '1kg', servings: 30, images: ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800'], stock: 85, isFeatured: true, rating: 4.3, numReviews: 175, tags: ['vegan', 'plant protein', 'dairy-free'], freeGift: 'Free Shaker Sipper', nutritionFacts: { calories: 110, protein: 22, carbs: 5, fat: 2, fiber: 3 } },

  // === CREATINE ===
  { name: 'IronStack Pure Creatine', description: 'Pure micronized creatine monohydrate for maximum strength and power output.', price: 999, category: 'creatine', brand: 'IronStack', flavor: ['Unflavored'], weight: '300g', servings: 60, images: ['/images/products/creatine.png'], stock: 200, isFeatured: true, isBestseller: true, rating: 4.9, numReviews: 800, tags: ['creatine', 'strength', 'power'], freeGift: 'Free Shaker Sipper', nutritionFacts: { calories: 0, protein: 0, carbs: 0, fat: 0 } },

  // === PRE-WORKOUT ===
  { name: 'IronStack Ignite Pre', description: 'Explosive energy, focus and pumps. Fueled by caffeine, beta-alanine and citrulline.', price: 1799, category: 'pre-workout', brand: 'IronStack', flavor: ['Watermelon', 'Blue Raspberry', 'Cherry Limeade'], weight: '300g', servings: 30, images: ['/images/products/preworkout.png'], stock: 80, isFeatured: true, rating: 4.6, numReviews: 340, tags: ['pre-workout', 'energy', 'focus'], freeGift: 'Free Shaker Sipper', nutritionFacts: { calories: 5, protein: 0, carbs: 1, fat: 0 } },
  { name: 'IronStack Fury Extreme', description: 'Max-dose stim pre-workout with 400mg caffeine, nootropics and pump matrix for advanced lifters.', price: 2299, category: 'pre-workout', brand: 'IronStack', flavor: ['Sour Gummy', 'Tropical Punch', 'Icy Blue'], weight: '350g', servings: 25, images: ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800'], stock: 45, rating: 4.7, numReviews: 150, tags: ['pre-workout', 'extreme energy', 'pump'], nutritionFacts: { calories: 10, protein: 0, carbs: 2, fat: 0 } },

  // === AMINO ACIDS & RECOVERY ===
  { name: 'IronStack Recover BCAA', description: 'Essential branched-chain amino acids to support muscle recovery and reduce soreness.', price: 1299, category: 'amino-acids', brand: 'IronStack', flavor: ['Watermelon', 'Grape', 'Mango'], weight: '400g', servings: 30, images: ['/images/products/bcaa.png'], stock: 120, isFeatured: true, rating: 4.7, numReviews: 560, tags: ['bcaa', 'recovery', 'amino'], nutritionFacts: { calories: 10, protein: 5, carbs: 0, fat: 0 } },
  { name: 'IronStack EAA Complete', description: 'Full-spectrum Essential Amino Acids with all 9 EAAs for complete muscle protein synthesis and recovery.', price: 1499, category: 'amino-acids', brand: 'IronStack', flavor: ['Mixed Berry', 'Lemon Lime', 'Orange'], weight: '350g', servings: 30, images: ['/images/products/eaa.png'], stock: 95, isFeatured: true, rating: 4.6, numReviews: 290, tags: ['eaa', 'amino acids', 'recovery', 'muscle synthesis'], nutritionFacts: { calories: 15, protein: 8, carbs: 1, fat: 0 } },
  { name: 'IronStack Glutamine Pro', description: 'L-Glutamine 5000mg for enhanced recovery, gut health and immune support. The recovery essential.', price: 899, category: 'amino-acids', brand: 'IronStack', flavor: ['Unflavored', 'Blue Raspberry'], weight: '300g', servings: 60, images: ['/images/products/glutamine.png'], stock: 140, rating: 4.5, numReviews: 220, tags: ['glutamine', 'recovery', 'immune', 'gut health'], nutritionFacts: { calories: 0, protein: 5, carbs: 0, fat: 0 } },
  { name: 'IronStack Electrolyte Rush', description: 'Advanced electrolyte formula with sodium, potassium, magnesium and coconut water for rapid rehydration.', price: 699, category: 'amino-acids', brand: 'IronStack', flavor: ['Orange', 'Lemon', 'Watermelon'], weight: '200g', servings: 40, images: ['/images/products/electrolyte.png'], stock: 200, isBestseller: true, rating: 4.4, numReviews: 410, tags: ['electrolyte', 'hydration', 'recovery', 'endurance'], nutritionFacts: { calories: 10, protein: 0, carbs: 3, fat: 0 } },
  { name: 'IronStack ZMA Night', description: 'Zinc, Magnesium & Vitamin B6 complex for deep sleep, testosterone support and overnight recovery.', price: 599, category: 'amino-acids', brand: 'IronStack', flavor: ['Unflavored'], servings: 90, images: ['https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=800'], stock: 180, rating: 4.3, numReviews: 160, tags: ['zma', 'sleep', 'testosterone', 'recovery'], nutritionFacts: { calories: 0 } },
  { name: 'IronStack Joint Guard', description: 'Advanced joint support with Glucosamine, Chondroitin, and MSM for flexibility and joint health.', price: 1199, category: 'recovery', brand: 'IronStack', images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800'], stock: 110, rating: 4.6, numReviews: 180, tags: ['joint support', 'recovery', 'flexibility'], nutritionFacts: { calories: 0 } },
  { name: 'IronStack Collagen', description: 'Premium grass-fed collagen peptides for joint, skin, hair, and nail health. 10g collagen per scoop.', price: 1899, category: 'recovery', brand: 'IronStack', flavor: ['Unflavored'], images: ['/images/products/collagen.png'], weight: '300g', servings: 30, stock: 75, rating: 4.7, numReviews: 240, tags: ['collagen', 'recovery', 'skin', 'joints'], nutritionFacts: { calories: 40, protein: 10, carbs: 0, fat: 0 } },

  // === VITAMINS ===
  { name: 'IronStack Vita-Flow', description: 'Complete multivitamin with 23 essential vitamins and minerals for overall health.', price: 799, category: 'vitamins', brand: 'IronStack', flavor: ['Unflavored'], images: ['/images/products/vitamins.png'], stock: 300, isBestseller: true, rating: 4.5, numReviews: 430, tags: ['vitamins', 'health', 'immunity'], nutritionFacts: { calories: 0 } },
  { name: 'IronStack Omega-Pure', description: 'Ultra-pure fish oil with 2400mg EPA+DHA per serving for heart and joint health.', price: 899, category: 'vitamins', brand: 'IronStack', images: ['/images/products/omega.png'], stock: 250, rating: 4.6, numReviews: 320, tags: ['omega-3', 'fish oil', 'heart'], nutritionFacts: { calories: 10, fat: 1 } },

  // === FAT BURNER ===
  { name: 'IronStack Shred', description: 'Advanced thermogenic formula to boost metabolism and accelerate fat loss.', price: 1599, category: 'fat-burner', brand: 'IronStack', flavor: ['Unflavored'], servings: 60, images: ['/images/products/shred.png'], stock: 90, rating: 4.3, numReviews: 190, tags: ['fat burner', 'weight loss', 'thermogenic'], nutritionFacts: { calories: 5 } },
];

const User = require('./models/User');
const bcrypt = require('bcryptjs');

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/supplement-store')
  .then(async () => {
    console.log('✅ MongoDB connected');
    
    // Auto-seed admin user
    const adminEmail = 'admin@ironstack.com';
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      await User.create({
        name: 'IronStack Admin',
        email: adminEmail,
        password: 'admin123',
        role: 'admin'
      });
      console.log('👑 Default Admin Created: admin@ironstack.com / admin123');
    }


    // Auto-seed/Restore missing sample products
    let restoredCount = 0;
    for (const p of sampleProducts) {
      const result = await Product.updateOne(
        { name: p.name },
        { $setOnInsert: p },
        { upsert: true }
      );
      if (result.upsertedCount > 0) restoredCount++;
    }
    if (restoredCount > 0) {
      console.log(`🌱 Restored ${restoredCount} missing sample products`);
    }

    app.listen(process.env.PORT || 5000, () =>
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });
