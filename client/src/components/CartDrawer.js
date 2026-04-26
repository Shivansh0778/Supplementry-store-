import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FiX, FiTrash2, FiPlus, FiMinus, FiShoppingBag } from 'react-icons/fi';
import styles from './CartDrawer.module.css';

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartTotal, updateQuantity } = useCart();

  const shipping = cartTotal >= 1999 ? 0 : 99;
  const tax = Math.round(cartTotal * 0.05);
  const total = cartTotal + shipping + tax;

  return (
    <>
      {cartOpen && <div className={styles.overlay} onClick={() => setCartOpen(false)} />}
      <div className={`${styles.drawer} ${cartOpen ? styles.open : ''}`}>
        <div className={styles.header}>
          <h2>Your Cart</h2>
          <span className={styles.count}>{cart.items?.length || 0} items</span>
          <button className={styles.close} onClick={() => setCartOpen(false)}>
            <FiX size={22} />
          </button>
        </div>

        {!cart.items?.length ? (
          <div className={styles.empty}>
            <FiShoppingBag size={56} color="var(--muted)" />
            <p>Your cart is empty</p>
            <Link to="/shop" className="btn btn-primary" onClick={() => setCartOpen(false)}>
              Shop Now
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.items}>
              {cart.items.filter(i => i.product).map((item) => (
                <div key={`${item.product._id}-${item.flavor}`} className={styles.item}>
                  <img
                    src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=100'}
                    alt={item.product.name}
                    className={styles.itemImg}
                  />
                  <div className={styles.itemInfo}>
                    <p className={styles.itemBrand}>{item.product.brand}</p>
                    <p className={styles.itemName}>{item.product.name}</p>
                    {item.flavor && <p className={styles.itemFlavor}>{item.flavor}</p>}
                    <p className={styles.itemPrice}>
                      ₹{((item.product.discountPrice || item.product.price || 0) * item.quantity).toLocaleString()}
                    </p>
                  </div>
                  <div className={styles.itemActions}>
                    <div className={styles.qty}>
                      <button onClick={() => updateQuantity(item.product._id, item.quantity - 1, item.flavor)}>
                        <FiMinus size={12} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product._id, item.quantity + 1, item.flavor)}>
                        <FiPlus size={12} />
                      </button>
                    </div>
                    <button
                      className={styles.remove}
                      onClick={() => updateQuantity(item.product._id, 0, item.flavor)}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span className={shipping === 0 ? styles.free : ''}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span>GST (5%)</span>
                <span>₹{tax}</span>
              </div>
              {shipping > 0 && (
                <p className={styles.freeShipNote}>
                  Add ₹{(1999 - cartTotal).toLocaleString()} more for free shipping
                </p>
              )}
              <div className={styles.total}>
                <span>Total</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
              <Link
                to="/checkout"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
                onClick={() => setCartOpen(false)}
              >
                Proceed to Checkout
              </Link>
              <button
                className="btn btn-ghost"
                style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                onClick={() => setCartOpen(false)}
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
