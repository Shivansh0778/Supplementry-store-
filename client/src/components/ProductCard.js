import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiStar } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    addToCart(product._id, 1, product.flavor?.[0] || '');
  };

  // Null-safe price handling — product.price could be 0, undefined, or a string from DB
  const price = product?.price != null ? Number(product.price) : null;
  const discountPrice = product?.discountPrice != null ? Number(product.discountPrice) : null;

  // Don't render cards with no price data
  if (!product || price === null) return null;

  const displayPrice = discountPrice ?? price;

  const discount = discountPrice && price > 0
    ? Math.round(((price - discountPrice) / price) * 100)
    : null;

  return (
    <Link to={`/product/${product._id}`} className={styles.card}>
      <div className={styles.imageWrap}>
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400'}
          alt={product.name}
          className={styles.image}
        />
        {product.isBestseller && <span className={styles.tag + ' ' + styles.tagBestseller}>Bestseller</span>}
        {product.isFeatured && !product.isBestseller && <span className={styles.tag + ' ' + styles.tagFeatured}>Featured</span>}
        {discount && <span className={styles.discount}>-{discount}%</span>}
        {product.freeGift && <span className={styles.freeGift}>🎁 {product.freeGift}</span>}
        {product.stock === 0 && <div className={styles.outOfStock}>Out of Stock</div>}
      </div>

      <div className={styles.info}>
        <p className={styles.brand}>{product.brand}</p>
        <h3 className={styles.name}>{product.name}</h3>

        <div className={styles.meta}>
          <div className={styles.rating}>
            <FiStar size={12} fill="#eab308" color="#eab308" />
            <span>{product.rating?.toFixed(1) || '0.0'}</span>
            <span className={styles.reviews}>({product.numReviews || 0})</span>
          </div>
          {product.weight && <span className={styles.weight}>{product.weight}</span>}
        </div>

        <div className={styles.bottom}>
          <div className={styles.priceGroup}>
            <span className={styles.price}>₹{displayPrice.toLocaleString()}</span>
            {discountPrice && (
              <span className={styles.oldPrice}>₹{price.toLocaleString()}</span>
            )}
          </div>
          <button
            className={styles.cartBtn}
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            title="Add to cart"
          >
            <FiShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
}
