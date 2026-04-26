import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import styles from './Checkout.module.css';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
    country: user?.address?.country || 'India',
    paymentMethod: 'COD',
  });

  const shipping = cartTotal >= 1999 ? 0 : 99;
  const tax = Math.round(cartTotal * 0.05);
  const total = cartTotal + shipping + tax;

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const createOrder = async () => {
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0],
      price: item.product.discountPrice || item.product.price,
      quantity: item.quantity,
      flavor: item.flavor,
    }));
    const { data } = await api.post('/orders', {
      orderItems,
      shippingAddress: { street: form.street, city: form.city, state: form.state, zip: form.zip, country: form.country },
      paymentMethod: form.paymentMethod,
      itemsPrice: cartTotal,
      shippingPrice: shipping,
      taxPrice: tax,
      totalPrice: total,
    });
    return data;
  };

  const handleRazorpayPayment = async (order) => {
    try {
      // Create Razorpay order
      const { data: razorpayData } = await api.post('/payment/create-order', {
        amount: total,
        orderId: order._id,
      });

      if (razorpayData.isMock) {
        toast.loading('Simulating Secure Payment (Development Mode)...', { id: 'mock-pay' });
        setTimeout(async () => {
          try {
            await api.post('/payment/verify', {
              razorpay_order_id: razorpayData.id,
              razorpay_payment_id: `pay_mock_${Date.now()}`,
              razorpay_signature: 'mock_signature',
              orderId: order._id,
            });
            await clearCart();
            toast.success('Payment successful! (Simulated)', { id: 'mock-pay' });
            navigate(`/order/${order._id}`);
          } catch (err) {
            toast.error('Simulation verification failed.', { id: 'mock-pay' });
          }
        }, 2000);
        return;
      }

      const options = {
        key: razorpayData.key,
        amount: razorpayData.amount,
        currency: razorpayData.currency,
        name: 'IronStack',
        description: `Order #${order._id.slice(-8).toUpperCase()}`,
        order_id: razorpayData.id,
        handler: async function (response) {
          try {
            // Verify payment on server
            await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: order._id,
            });
            await clearCart();
            toast.success('Payment successful! Order placed.');
            navigate(`/order/${order._id}`);
          } catch (err) {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#ff4d1c',
        },
        config: {
          display: {
            blocks: {
              upi: {
                name: 'UPI',
                instruments: [{ method: 'upi' }],
              },
            },
            sequence: ['block.upi'],
            preferences: {
              show_default_blocks: true,
            },
          },
        },
        modal: {
          ondismiss: function () {
            toast.error('Payment cancelled. Your order is saved — you can pay later.');
            navigate(`/order/${order._id}`);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error('Failed to initiate payment. Please try again.');
    }
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!cart.items?.length) { toast.error('Cart is empty'); return; }
    setLoading(true);
    try {
      const order = await createOrder();

      if (form.paymentMethod === 'COD') {
        // COD — just place the order
        await clearCart();
        toast.success('Order placed successfully!');
        navigate(`/order/${order._id}`);
      } else {
        // Online payment via Razorpay
        await handleRazorpayPayment(order);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  if (!cart.items?.length) {
    return <div style={{ textAlign: 'center', padding: 80 }}>
      <p style={{ marginBottom: 16 }}>Your cart is empty</p>
      <button className="btn btn-primary" onClick={() => navigate('/shop')}>Shop Now</button>
    </div>;
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 style={{ marginBottom: 32 }}>Checkout</h1>
        <div className={styles.layout}>
          {/* Form */}
          <div className={styles.formSection}>
            <form onSubmit={handleOrder}>
              <div className={styles.section}>
                <h3>Shipping Address</h3>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input className="form-input" placeholder="123 Main St, Apt 4B" value={form.street} onChange={set('street')} required />
                </div>
                <div className={styles.row2}>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input className="form-input" placeholder="Mumbai" value={form.city} onChange={set('city')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input className="form-input" placeholder="Maharashtra" value={form.state} onChange={set('state')} required />
                  </div>
                </div>
                <div className={styles.row2}>
                  <div className="form-group">
                    <label className="form-label">PIN Code</label>
                    <input className="form-input" placeholder="400001" value={form.zip} onChange={set('zip')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input className="form-input" value={form.country} onChange={set('country')} required />
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Payment Method</h3>
                <div className={styles.paymentOptions}>
                  {[
                    { value: 'COD', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
                    { value: 'Razorpay', label: 'Pay Online (Razorpay)', icon: '💳', desc: 'UPI, Cards, Net Banking, Wallets' },
                  ].map(opt => (
                    <label key={opt.value} className={`${styles.payOpt} ${form.paymentMethod === opt.value ? styles.payActive : ''}`}>
                      <input type="radio" name="payment" value={opt.value} checked={form.paymentMethod === opt.value} onChange={set('paymentMethod')} />
                      <span className={styles.payIcon}>{opt.icon}</span>
                      <div className={styles.payInfo}>
                        <span className={styles.payLabel}>{opt.label}</span>
                        <span className={styles.payDesc}>{opt.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>

                {form.paymentMethod === 'Razorpay' && (
                  <div className={styles.razorpayBadge}>
                    <span>🔒</span>
                    <span>Secured by <strong>Razorpay</strong> — supports UPI, Credit/Debit Cards, Net Banking, and Wallets</span>
                  </div>
                )}
              </div>

              <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                {loading ? 'Processing...' : form.paymentMethod === 'COD' ? `Place Order · ₹${total.toLocaleString()}` : `Pay ₹${total.toLocaleString()} with Razorpay`}
              </button>
            </form>
          </div>

          {/* Summary */}
          <div className={styles.summary}>
            <h3>Order Summary</h3>
            <div className={styles.items}>
              {cart.items.map(item => (
                <div key={`${item.product?._id}-${item.flavor}`} className={styles.item}>
                  <img src={item.product?.images?.[0] || ''} alt={item.product?.name} />
                  <div>
                    <p className={styles.itemName}>{item.product?.name}</p>
                    {item.flavor && <p className={styles.itemFlavor}>{item.flavor}</p>}
                    <p className={styles.itemQty}>Qty: {item.quantity}</p>
                  </div>
                  <strong>₹{((item.price || 0) * item.quantity).toLocaleString()}</strong>
                </div>
              ))}
            </div>
            <div className={styles.totals}>
              <div className={styles.totalRow}><span>Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
              <div className={styles.totalRow}><span>Shipping</span><span className={shipping === 0 ? styles.free : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
              <div className={styles.totalRow}><span>GST (5%)</span><span>₹{tax}</span></div>
              <div className={styles.grandTotal}><span>Total</span><span>₹{total.toLocaleString()}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
