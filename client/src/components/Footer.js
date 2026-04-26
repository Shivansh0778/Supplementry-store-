import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <div className={styles.logo}><span>🔱</span> IronStack</div>
            <p>Fuel your performance with premium supplements trusted by athletes worldwide.</p>
            <div className={styles.socials}>
              {['Instagram', 'YouTube', 'Twitter', 'Facebook'].map(s => (
                <a key={s} href="#!" className={styles.social}>{s[0]}</a>
              ))}
            </div>
          </div>

          <div>
            <h4>Shop</h4>
            <ul>
              {[['Protein', '/shop?category=protein'], ['Pre-Workout', '/shop?category=pre-workout'],
                ['Creatine', '/shop?category=creatine'], ['Vitamins', '/shop?category=vitamins'],
                ['All Products', '/shop']].map(([label, path]) => (
                <li key={label}><Link to={path}>{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Account</h4>
            <ul>
              {[['Sign In', '/login'], ['Register', '/register'],
                ['My Orders', '/orders'], ['My Profile', '/profile']].map(([label, path]) => (
                <li key={label}><Link to={path}>{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Support</h4>
            <ul>
              {['FAQ', 'Shipping Policy', 'Returns', 'Contact Us'].map(s => (
                <li key={s}><a href="#!">{s}</a></li>
              ))}
            </ul>
            <div className={styles.trust}>
              <div className={styles.trustItem}><span>🔒</span> Secure Payments</div>
              <div className={styles.trustItem}><span>🚚</span> Fast Delivery</div>
              <div className={styles.trustItem}><span>✅</span> 100% Authentic</div>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} IronStack. All rights reserved.</p>
          <p>Made with 💪 for fitness enthusiasts</p>
        </div>
      </div>
    </footer>
  );
}
