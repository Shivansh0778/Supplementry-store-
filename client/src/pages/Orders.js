import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import styles from './Orders.module.css';

const STATUS_COLORS = {
  pending: 'yellow', processing: 'blue', shipped: 'blue',
  delivered: 'green', cancelled: 'accent'
};

const STATUS_ICONS = {
  pending: '⏳', processing: '⚙️', shipped: '🚚',
  delivered: '✅', cancelled: '❌'
};

export function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/myorders')
      .then(r => setOrders(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 style={{ marginBottom: 32 }}>My Orders</h1>
        {orders.length === 0 ? (
          <div className={styles.empty}>
            <p>📦 You haven't placed any orders yet.</p>
            <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className={styles.list}>
            {orders.map(order => (
              <div key={order._id} className={styles.orderCard}>
                <div className={styles.orderTop}>
                  <div>
                    <p className={styles.orderId}>Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className={styles.orderDate}>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                  <div className={styles.orderMeta}>
                    <span className={`badge badge-${STATUS_COLORS[order.status] || 'yellow'}`}>
                      {STATUS_ICONS[order.status] || ''} {order.status}
                    </span>
                    {order.isPaid ? (
                      <span className={styles.paidBadge}>💳 Paid</span>
                    ) : (
                      <span className={styles.unpaidBadge}>
                        {order.paymentMethod === 'COD' ? '💵 COD' : '⏳ Unpaid'}
                      </span>
                    )}
                    <strong className={styles.orderTotal}>₹{order.totalPrice.toLocaleString()}</strong>
                  </div>
                </div>
                <div className={styles.orderItems}>
                  {order.orderItems.slice(0, 3).map((item, i) => (
                    <div key={i} className={styles.miniItem}>
                      {item.image && <img src={item.image} alt={item.name} />}
                      <div>
                        <p>{item.name}</p>
                        <p>Qty: {item.quantity} {item.flavor ? `· ${item.flavor}` : ''}</p>
                      </div>
                    </div>
                  ))}
                  {order.orderItems.length > 3 && (
                    <p className={styles.moreItems}>+{order.orderItems.length - 3} more</p>
                  )}
                </div>
                <Link to={`/order/${order._id}`} className="btn btn-ghost btn-sm">View Details →</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(r => setOrder(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;
  if (!order) return <div style={{ textAlign: 'center', padding: 80 }}>Order not found</div>;

  const steps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = steps.indexOf(order.status);

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.detailHead}>
          <div>
            <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p style={{ color: 'var(--text-dim)', marginTop: 4 }}>
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <span className={`badge badge-${STATUS_COLORS[order.status] || 'yellow'}`} style={{ fontSize: 14, padding: '6px 16px' }}>
            {STATUS_ICONS[order.status] || ''} {order.status}
          </span>
        </div>

        {/* Progress Tracker */}
        {order.status !== 'cancelled' && (
          <div className={styles.progress}>
            {steps.map((s, i) => (
              <React.Fragment key={s}>
                <div className={styles.step}>
                  <div className={`${styles.stepDot} ${i <= currentStep ? styles.stepDone : ''}`}>
                    {i <= currentStep ? '✓' : i + 1}
                  </div>
                  <span className={i <= currentStep ? styles.stepLabelActive : styles.stepLabel}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </span>
                </div>
                {i < steps.length - 1 && <div className={`${styles.stepLine} ${i < currentStep ? styles.stepLineDone : ''}`} />}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Payment Status Card */}
        <div className={styles.paymentCard}>
          <div className={styles.paymentCardHeader}>
            <h3>💳 Payment Details</h3>
            {order.isPaid ? (
              <span className={styles.paidBadgeLg}>✅ Payment Confirmed</span>
            ) : (
              <span className={styles.unpaidBadgeLg}>
                {order.paymentMethod === 'COD' ? '💵 Cash on Delivery' : '⏳ Payment Pending'}
              </span>
            )}
          </div>
          <div className={styles.paymentInfo}>
            <div className={styles.paymentRow}>
              <span>Method</span>
              <span>{order.paymentMethod === 'Razorpay' ? 'Online (Razorpay)' : order.paymentMethod}</span>
            </div>
            {order.isPaid && (
              <>
                <div className={styles.paymentRow}>
                  <span>Paid At</span>
                  <span>{new Date(order.paidAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                {order.paymentResult?.id && (
                  <div className={styles.paymentRow}>
                    <span>Transaction ID</span>
                    <span className={styles.txnId}>{order.paymentResult.id}</span>
                  </div>
                )}
              </>
            )}
            {!order.isPaid && order.paymentMethod === 'COD' && (
              <div className={styles.paymentRow}>
                <span>Status</span>
                <span>Payment will be collected at delivery</span>
              </div>
            )}
          </div>
        </div>

        <div className={styles.detailLayout}>
          <div>
            {/* Items */}
            <div className={styles.detailSection}>
              <h3>Items Ordered</h3>
              {order.orderItems.map((item, i) => (
                <div key={i} className={styles.detailItem}>
                  {item.image && <img src={item.image} alt={item.name} />}
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600 }}>{item.name}</p>
                    {item.flavor && <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>{item.flavor}</p>}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>×{item.quantity}</p>
                    <p style={{ fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping */}
            <div className={styles.detailSection}>
              <h3>Shipping Address</h3>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>

          {/* Totals */}
          <div className={styles.detailSection} style={{ alignSelf: 'flex-start' }}>
            <h3>Order Total</h3>
            <div className={styles.totalRows}>
              <div className={styles.totalRow}><span>Items</span><span>₹{order.itemsPrice.toLocaleString()}</span></div>
              <div className={styles.totalRow}><span>Shipping</span><span>{order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice}`}</span></div>
              <div className={styles.totalRow}><span>Tax</span><span>₹{order.taxPrice}</span></div>
              <div className={styles.grandRow}><span>Total</span><span>₹{order.totalPrice.toLocaleString()}</span></div>
            </div>
            <Link to="/orders" className="btn btn-ghost btn-sm" style={{ marginTop: 16 }}>← Back to Orders</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
