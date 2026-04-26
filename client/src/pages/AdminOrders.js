import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { FiPackage, FiCheckCircle, FiClock, FiTruck, FiXCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import styles from './AdminOrders.module.css';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/admin/orders');
      setOrders(data);
    } catch (err) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, statusData) => {
    try {
      await api.put(`/admin/orders/${id}/status`, statusData);
      toast.success('Order updated');
      fetchOrders();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.header}>
          <h1><FiPackage /> Order Management</h1>
          <p>Manage store orders and fulfillment status</p>
        </header>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td className={styles.id}>#{order._id.slice(-8).toUpperCase()}</td>
                  <td>
                    <div className={styles.customer}>
                      <strong>{order.user?.name}</strong>
                      <span>{order.user?.email}</span>
                    </div>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>₹{order.totalPrice.toLocaleString()}</td>
                  <td>
                    <span className={`${styles.badge} ${order.isPaid ? styles.paid : styles.unpaid}`}>
                      {order.isPaid ? 'Paid' : 'Unpaid'} ({order.paymentMethod})
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[order.status]}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </td>
                  <td className={styles.actions}>
                    <select 
                      value={order.status} 
                      onChange={(e) => updateStatus(order._id, { status: e.target.value })}
                      className={styles.select}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {!order.isPaid && (
                      <button 
                        onClick={() => updateStatus(order._id, { isPaid: true })}
                        className={styles.payBtn}
                        title="Mark as Paid"
                      >
                        <FiCheckCircle size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
