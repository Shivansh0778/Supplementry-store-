import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import styles from './Home.module.css';

const categories = [
  { label: 'Protein', icon: '🥤', value: 'protein', desc: 'Whey, Casein, Plant-based' },
  { label: 'Pre-Workout', icon: '⚡', value: 'pre-workout', desc: 'Energy & Focus' },
  { label: 'Creatine', icon: '💪', value: 'creatine', desc: 'Strength & Power' },
  { label: 'Vitamins', icon: '💊', value: 'vitamins', desc: 'Health & Immunity' },
  { label: 'Amino Acids', icon: '🔬', value: 'amino-acids', desc: 'Recovery & Repair' },
  { label: 'Fat Burners', icon: '🔥', value: 'fat-burner', desc: 'Weight Management' },
];

const features = [
  { icon: '🔒', title: 'Authenticity Guaranteed', desc: '100% genuine products sourced directly from brands' },
  { icon: '🚚', title: 'Fast Delivery', desc: 'Same day dispatch with express shipping options' },
  { icon: '💰', title: 'Best Prices', desc: 'Competitive pricing with regular deals and offers' },
  { icon: '🎯', title: 'Expert Support', desc: 'Get advice from certified nutrition experts' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featRes, bestRes] = await Promise.all([
          api.get('/products?featured=true&limit=4'),
          api.get('/products?limit=4&sort=rating'),
        ]);
        setFeatured(featRes.data.products);
        setBestsellers(bestRes.data.products);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className={styles.home}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className="badge badge-accent" style={{ marginBottom: 16 }}>New Arrivals In Stock</span>
          <h1 className={styles.heroTitle}>
            BEYOND YOUR<br />
            <span className={styles.heroAccent}>IRONSTACK LIMITS</span>
          </h1>
          <p className={styles.heroDesc}>
            Premium supplements for serious athletes. Protein, pre-workouts, creatine and more — 
            authentic products at unbeatable prices.
          </p>
          <div className={styles.heroActions}>
            <Link to="/shop" className="btn btn-primary btn-lg">Shop Now →</Link>
            <Link to="/shop?category=protein" className="btn btn-outline btn-lg">View Proteins</Link>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}><strong>50K+</strong><span>Happy Customers</span></div>
            <div className={styles.statDivider} />
            <div className={styles.stat}><strong>500+</strong><span>Products</span></div>
            <div className={styles.statDivider} />
            <div className={styles.stat}><strong>100%</strong><span>Authentic</span></div>
          </div>
        </div>
        <div className={styles.heroImage}>
          <div className={styles.heroImageGlow} />
          <img
            src="/images/branding/hero.png"
            alt="IronStack"
            className={styles.heroImg}
          />
        </div>
      </section>

      {/* Categories */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2>Shop By Category</h2>
            <Link to="/shop" className={styles.seeAll}>View All →</Link>
          </div>
          <div className={styles.categoryGrid}>
            {categories.map((cat) => (
              <Link key={cat.value} to={`/shop?category=${cat.value}`} className={styles.catCard}>
                <span className={styles.catIcon}>{cat.icon}</span>
                <div>
                  <p className={styles.catLabel}>{cat.label}</p>
                  <p className={styles.catDesc}>{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2>Featured Products</h2>
            <Link to="/shop?featured=true" className={styles.seeAll}>See All →</Link>
          </div>
          {loading ? (
            <div className="page-loading"><div className="spinner" /></div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Banner */}
      <section className={styles.banner}>
        <div className="container">
          <div className={styles.bannerInner}>
            <div>
              <h2 className={styles.bannerTitle}>GET YOUR FIRST ORDER</h2>
              <p className={styles.bannerSub}>Use code <strong style={{ color: 'var(--accent)' }}>POWER10</strong> at checkout for 10% off</p>
            </div>
            <Link to="/shop" className="btn btn-primary btn-lg">Start Shopping</Link>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2>Bestsellers</h2>
            <Link to="/shop?sort=rating" className={styles.seeAll}>See All →</Link>
          </div>
          {loading ? (
            <div className="page-loading"><div className="spinner" /></div>
          ) : (
            <div className="products-grid">
              {bestsellers.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.featuresGrid}>
            {features.map((f) => (
              <div key={f.title} className={styles.featureCard}>
                <span className={styles.featureIcon}>{f.icon}</span>
                <div>
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
