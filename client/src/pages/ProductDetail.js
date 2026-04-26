import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FiStar, FiMinus, FiPlus, FiShoppingCart, FiTruck, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import styles from './ProductDetail.module.css';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, setCartOpen } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [tab, setTab] = useState('desc');
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
        if (data.flavor?.length) setSelectedFlavor(data.flavor[0]);
      } catch (err) {
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetch();
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { window.location.href = '/login'; return; }
    await addToCart(product._id, qty, selectedFlavor);
    setCartOpen(true);
  };

  const submitReview = async () => {
    if (!user) { toast.error('Sign in to leave a review'); return; }
    setSubmitting(true);
    try {
      await api.post(`/products/${id}/reviews`, review);
      toast.success('Review submitted!');
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;
  if (!product) return <div style={{ textAlign: 'center', padding: 80 }}>Product not found</div>;

  const displayPrice = product.discountPrice || product.price;
  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : null;

  const images = product.images?.length ? product.images : ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600'];

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Breadcrumb */}
        <div className={styles.breadcrumb}>
          <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <Link to={`/shop?category=${product.category}`}>{product.category}</Link> / <span>{product.name}</span>
        </div>

        <div className={styles.layout}>
          {/* Images */}
          <div className={styles.imageSection}>
            <div className={styles.mainImage}>
              <img src={images[selectedImage]} alt={product.name} />
              {discount && <span className={styles.discountBadge}>-{discount}%</span>}
            </div>
            {images.length > 1 && (
              <div className={styles.thumbs}>
                {images.map((img, i) => (
                  <button key={i} className={`${styles.thumb} ${i === selectedImage ? styles.activeThumb : ''}`} onClick={() => setSelectedImage(i)}>
                    <img src={img} alt={`View ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className={styles.info}>
            <div className={styles.brand}>{product.brand}</div>
            <h1 className={styles.name}>{product.name}</h1>

            <div className={styles.ratingRow}>
              <div className="stars">
                {[1,2,3,4,5].map(s => (
                  <FiStar key={s} size={14} fill={s <= Math.round(product.rating) ? '#eab308' : 'none'} color="#eab308" />
                ))}
              </div>
              <span className={styles.ratingVal}>{product.rating?.toFixed(1)}</span>
              <span className={styles.ratingCount}>({product.numReviews} reviews)</span>
            </div>

            <div className={styles.priceRow}>
              <span className={styles.price}>₹{displayPrice.toLocaleString()}</span>
              {product.discountPrice && <span className={styles.oldPrice}>₹{product.price.toLocaleString()}</span>}
              {discount && <span className="badge badge-green">Save {discount}%</span>}
              {product.freeGift && <span className={styles.freeGiftTag}>🎁 {product.freeGift}</span>}
            </div>

            {product.weight && product.servings && (
              <div className={styles.specs}>
                <div className={styles.spec}><span>Weight</span><strong>{product.weight}</strong></div>
                <div className={styles.spec}><span>Servings</span><strong>{product.servings}</strong></div>
                <div className={styles.spec}><span>Per Serving</span><strong>₹{Math.round(displayPrice / product.servings)}</strong></div>
              </div>
            )}

            {/* Flavor */}
            {product.flavor?.length > 0 && (
              <div className={styles.option}>
                <p className={styles.optionLabel}>Flavor: <strong>{selectedFlavor}</strong></p>
                <div className={styles.flavorBtns}>
                  {product.flavor.map(f => (
                    <button
                      key={f}
                      className={`${styles.flavorBtn} ${selectedFlavor === f ? styles.flavorActive : ''}`}
                      onClick={() => setSelectedFlavor(f)}
                    >{f}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className={styles.option}>
              <p className={styles.optionLabel}>Quantity</p>
              <div className={styles.qtyRow}>
                <div className={styles.qtyControl}>
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}><FiMinus size={14} /></button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}><FiPlus size={14} /></button>
                </div>
                <span className={styles.stock}>
                  {product.stock > 0 ? <span className={styles.inStock}>✓ In Stock ({product.stock})</span> : <span className={styles.outStock}>Out of Stock</span>}
                </span>
              </div>
            </div>

            <div className={styles.actions}>
              <button
                className="btn btn-primary btn-lg"
                style={{ flex: 1 }}
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <FiShoppingCart size={18} /> Add to Cart
              </button>
            </div>

            {/* Trust */}
            <div className={styles.trust}>
              <div className={styles.trustItem}><FiTruck size={14} /> Free shipping on orders over ₹1999</div>
              <div className={styles.trustItem}><FiShield size={14} /> 100% authentic products guaranteed</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <div className={styles.tabNav}>
            {['desc', 'nutrition', 'reviews'].map(t => (
              <button key={t} className={`${styles.tabBtn} ${tab === t ? styles.tabActive : ''}`} onClick={() => setTab(t)}>
                {t === 'desc' ? 'Description' : t === 'nutrition' ? 'Nutrition Facts' : `Reviews (${product.numReviews})`}
              </button>
            ))}
          </div>

          <div className={styles.tabContent}>
            {tab === 'desc' && <p className={styles.desc}>{product.description}</p>}

            {tab === 'nutrition' && product.nutritionFacts && (
              <div className={styles.nutrition}>
                <h3>Nutrition Facts (per serving)</h3>
                <table className={styles.nutTable}>
                  <tbody>
                    {Object.entries(product.nutritionFacts).filter(([,v]) => v !== undefined).map(([key, val]) => (
                      <tr key={key}>
                        <td>{key.charAt(0).toUpperCase() + key.slice(1)}</td>
                        <td>{val}g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'reviews' && (
              <div className={styles.reviews}>
                {product.reviews?.length === 0 && <p className={styles.noReviews}>No reviews yet. Be the first!</p>}
                {product.reviews?.map((r) => (
                  <div key={r._id} className={styles.reviewCard}>
                    <div className={styles.reviewHead}>
                      <strong>{r.name}</strong>
                      <div className="stars">
                        {[1,2,3,4,5].map(s => <FiStar key={s} size={12} fill={s <= r.rating ? '#eab308' : 'none'} color="#eab308" />)}
                      </div>
                      <span className={styles.reviewDate}>{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p>{r.comment}</p>
                  </div>
                ))}

                {user && (
                  <div className={styles.reviewForm}>
                    <h4>Write a Review</h4>
                    <div className={styles.ratingPicker}>
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => setReview(r => ({ ...r, rating: s }))}>
                          <FiStar size={20} fill={s <= review.rating ? '#eab308' : 'none'} color="#eab308" />
                        </button>
                      ))}
                    </div>
                    <textarea
                      className="form-input"
                      rows={4}
                      placeholder="Share your experience..."
                      value={review.comment}
                      onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
                    />
                    <button className="btn btn-primary" onClick={submitReview} disabled={submitting || !review.comment}>
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
