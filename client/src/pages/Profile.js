import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import styles from './Profile.module.css';

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
    country: user?.address?.country || 'India',
  });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', {
        name: form.name,
        address: { street: form.street, city: form.city, state: form.state, zip: form.zip, country: form.country },
      });
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 style={{ marginBottom: 32 }}>My Profile</h1>
        <div className={styles.layout}>
          {/* Avatar card */}
          <div className={styles.avatarCard}>
            <div className={styles.avatar}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <h3>{user?.name}</h3>
            <p className={styles.email}>{user?.email}</p>
            <span className={`badge ${user?.role === 'admin' ? 'badge-accent' : 'badge-blue'}`}>
              {user?.role}
            </span>
            <div className={styles.memberSince}>
              Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.section}>
              <h3>Personal Info</h3>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={set('name')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={user?.email} disabled style={{ opacity: 0.6 }} />
              </div>
            </div>

            <div className={styles.section}>
              <h3>Default Address</h3>
              <div className="form-group">
                <label className="form-label">Street Address</label>
                <input className="form-input" placeholder="123 Main Street" value={form.street} onChange={set('street')} />
              </div>
              <div className={styles.row2}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input className="form-input" placeholder="Mumbai" value={form.city} onChange={set('city')} />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input className="form-input" placeholder="Maharashtra" value={form.state} onChange={set('state')} />
                </div>
              </div>
              <div className={styles.row2}>
                <div className="form-group">
                  <label className="form-label">PIN Code</label>
                  <input className="form-input" placeholder="400001" value={form.zip} onChange={set('zip')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input className="form-input" value={form.country} onChange={set('country')} />
                </div>
              </div>
            </div>

            <button className="btn btn-primary" style={{ minWidth: 160 }} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
