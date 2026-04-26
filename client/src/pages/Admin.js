import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import styles from './Admin.module.css';

const TABS = ['Products', 'Orders'];

export default function Admin() {
  const [tab, setTab] = useState('Products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({});
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { fetchAll(); }, [tab]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      if (tab === 'Products') {
        const { data } = await api.get('/products?limit=50');
        setProducts(data.products);
      } else {
        const { data } = await api.get('/admin/orders');
        setOrders(data);
      }
    } catch (err) {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(ps => ps.filter(p => p._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
  };

  const openForm = (product = null) => {
    setEditProduct(product);
    setForm(product ? { ...product, flavor: product.flavor?.join(', '), images: product.images?.join(', ') } : {
      name: '', brand: '', category: 'protein', price: '', stock: '', description: '', flavor: '', images: '', isFeatured: false, isBestseller: false
    });
    setShowForm(true);
  };

  const saveProduct = async () => {
    const payload = { ...form, price: +form.price, stock: +form.stock,
      flavor: form.flavor ? form.flavor.split(',').map(s => s.trim()) : [],
      images: form.images ? form.images.split(',').map(s => s.trim()) : [] };
    try {
      if (editProduct) {
        const { data } = await api.put(`/products/${editProduct._id}`, payload);
        setProducts(ps => ps.map(p => p._id === editProduct._id ? data : p));
        toast.success('Updated!');
      } else {
        const { data } = await api.post('/products', payload);
        setProducts(ps => [data, ...ps]);
        toast.success('Created!');
      }
      setShowForm(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
  };

  const updateOrderStatus = async (id, statusData) => {
    try {
      await api.put(`/admin/orders/${id}/status`, statusData);
      setOrders(os => os.map(o => o._id === id ? { ...o, ...statusData } : o));
      toast.success('Order updated');
    } catch { toast.error('Update failed'); }
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <h1>Admin Panel</h1>
          <div className={styles.tabs}>
            {TABS.map(t => <button key={t} className={`${styles.tab} ${tab === t ? styles.active : ''}`} onClick={() => setTab(t)}>{t}</button>)}
          </div>
        </div>

        {/* Products Tab */}
        {tab === 'Products' && (
          <>
            <div className={styles.actionBar}>
              <p>{products.length} products</p>
              <button className="btn btn-primary btn-sm" onClick={() => openForm()}>+ Add Product</button>
            </div>
            {loading ? <div className="page-loading"><div className="spinner" /></div> : (
              <div className={styles.table}>
                <div className={`${styles.row} ${styles.head}`}>
                  <span>Product</span><span>Category</span><span>Price</span><span>Stock</span><span>Rating</span><span>Actions</span>
                </div>
                {products.map(p => (
                  <div key={p._id} className={styles.row}>
                    <div className={styles.productCell}>
                      <img src={p.images?.[0] || ''} alt={p.name} />
                      <div>
                        <p>{p.name}</p>
                        <p className={styles.dim}>{p.brand}</p>
                      </div>
                    </div>
                    <span className="badge badge-blue">{p.category}</span>
                    <span>₹{p.price.toLocaleString()}</span>
                    <span className={p.stock < 10 ? styles.lowStock : ''}>{p.stock}</span>
                    <span>⭐ {p.rating?.toFixed(1)}</span>
                    <div className={styles.rowActions}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openForm(p)}>Edit</button>
                      <button className="btn btn-sm" style={{ background: 'rgba(255,77,28,0.15)', color: 'var(--accent)' }} onClick={() => deleteProduct(p._id)}>Del</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Orders Tab */}
        {tab === 'Orders' && (
          <>
            <div className={styles.actionBar}><p>{orders.length} orders</p></div>
            {loading ? <div className="page-loading"><div className="spinner" /></div> : (
              <div className={styles.table}>
                <div className={`${styles.row} ${styles.head}`}>
                  <span>Order ID</span><span>Customer</span><span>Total</span><span>Payment</span><span>Status</span><span>Update</span>
                </div>
                {orders.map(o => (
                  <div key={o._id} className={styles.row}>
                    <span className={styles.orderId}>#{o._id ? o._id.slice(-8).toUpperCase() : 'N/A'}</span>
                    <div><p>{o.user?.name || 'Deleted User'}</p><p className={styles.dim}>{o.user?.email || 'N/A'}</p></div>
                    <span>₹{o.totalPrice ? o.totalPrice.toLocaleString() : '0'}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`badge badge-${o.isPaid ? 'green' : 'accent'}`}>{o.isPaid ? 'Paid' : 'Unpaid'}</span>
                      {!o.isPaid && <button onClick={() => updateOrderStatus(o._id, { isPaid: true })} className={styles.payBtn} title="Mark as Paid">✓</button>}
                    </div>
                    <span className={`badge badge-${o.status === 'delivered' ? 'green' : o.status === 'cancelled' ? 'accent' : 'blue'}`}>{o.status}</span>
                    <select className="form-input" style={{ padding: '6px 10px', fontSize: 13, width: 'auto' }}
                      value={o.status || 'pending'} onChange={e => updateOrderStatus(o._id, { status: e.target.value })}>
                      {['pending','processing','shipped','delivered','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2>{editProduct ? 'Edit Product' : 'Add Product'}</h2>
            <div className={styles.formGrid}>
              {[['name','Name','text'],['brand','Brand','text'],['price','Price','number'],['stock','Stock','number'],['weight','Weight (e.g. 2kg)','text'],['servings','Servings','number']].map(([k,l,t]) => (
                <div className="form-group" key={k}>
                  <label className="form-label">{l}</label>
                  <input className="form-input" type={t} value={form[k] || ''} onChange={set(k)} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category || 'protein'} onChange={set('category')}>
                  {['protein','creatine','pre-workout','vitamins','amino-acids','fat-burner','recovery','bundles'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Flavors (comma-separated)</label>
                <input className="form-input" value={form.flavor || ''} onChange={set('flavor')} placeholder="Chocolate, Vanilla" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Image URLs (comma-separated)</label>
              <input className="form-input" value={form.images || ''} onChange={set('images')} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={3} value={form.description || ''} onChange={set('description')} />
            </div>
            <div className={styles.checkboxRow}>
              <label><input type="checkbox" checked={!!form.isFeatured} onChange={set('isFeatured')} /> Featured</label>
              <label><input type="checkbox" checked={!!form.isBestseller} onChange={set('isBestseller')} /> Bestseller</label>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={saveProduct}>Save</button>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
