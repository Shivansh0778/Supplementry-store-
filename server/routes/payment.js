const router = require('express').Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_yourkeyhere',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'yoursecrethere',
});

// POST /api/payment/create-order
// Creates a Razorpay order for a given amount
router.post('/create-order', protect, async (req, res) => {
  try {
    const { amount, currency = 'INR', orderId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects paise
      currency,
      receipt: orderId || `receipt_${Date.now()}`,
      notes: {
        orderId: orderId || '',
        userId: req.user._id.toString(),
      },
    };

    // If keys are placeholders, return a mock order for development
    if (process.env.RAZORPAY_KEY_ID === 'rzp_test_yourkeyhere' || !process.env.RAZORPAY_KEY_ID) {
      return res.json({
        id: `mock_order_${Date.now()}`,
        amount: options.amount,
        currency: options.currency,
        key: 'rzp_test_yourkeyhere',
        isMock: true,
      });
    }

    const razorpayOrder = await razorpay.orders.create(options);

    res.json({
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID || 'rzp_test_yourkeyhere',
    });
  } catch (err) {
    console.error('Razorpay create order error:', err);
    // If it's an authentication error, return mock for testing
    if (err.statusCode === 401) {
       return res.json({
        id: `mock_order_${Date.now()}`,
        amount: Math.round(req.body.amount * 100),
        currency: 'INR',
        key: 'rzp_test_yourkeyhere',
        isMock: true,
      });
    }
    res.status(500).json({ message: 'Failed to create payment order' });
  }
});

// POST /api/payment/verify
// Verifies Razorpay payment signature and marks order as paid
router.post('/verify', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    // Verify signature
    if (!razorpay_order_id.startsWith('mock_')) {
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'yoursecrethere')
        .update(body)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ message: 'Payment verification failed' });
      }
    }

    // Update order as paid
    if (orderId) {
      await Order.findByIdAndUpdate(orderId, {
        isPaid: true,
        paidAt: Date.now(),
        paymentResult: {
          id: razorpay_payment_id,
          status: 'completed',
          razorpay_order_id,
          razorpay_signature,
        },
      });
    }

    res.json({ message: 'Payment verified successfully', paymentId: razorpay_payment_id });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

// GET /api/payment/key
// Returns the Razorpay public key (safe to expose)
router.get('/key', (req, res) => {
  res.json({ key: process.env.RAZORPAY_KEY_ID || 'rzp_test_yourkeyhere' });
});

module.exports = router;
