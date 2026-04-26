import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { FiFilter, FiChevronDown, FiX } from 'react-icons/fi';
import styles from './Shop.module.css';

const CATEGORIES = [
  { label: 'All', value: '' },
  { label: 'Protein', value: 'protein' },
  { label: 'Pre-Workout', value: 'pre-workout' },
  { label: 'Creatine', value: 'creatine' },
  { label: 'Vitamins', value: 'vitamins' },
  { label: 'Amino Acids', value: 'amino-acids' },
  { label: 'Fat Burner', value: 'fat-burner' },
  { label: 'Recovery', value: 'recovery' },
];
const SORTS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low → High', value: 'price_asc' },
  { label: 'Price: High → Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating' },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [priceMin, setPriceMin] = useState(minPrice);
  const [priceMax, setPriceMax] = useState(maxPrice);

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 12, page });
      if (category) params.set('category', category);
      if (search) params.set('search', search);
      if (sort) params.set('sort', sort);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [category, search, sort, page, minPrice, maxPrice]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const applyPrice = () => {
    const p = new URLSearchParams(searchParams);
    if (priceMin) p.set('minPrice', priceMin); else p.delete('minPrice');
    if (priceMax) p.set('maxPrice', priceMax); else p.delete('maxPrice');
    p.delete('page');
    setSearchParams(p);
  };

  const clearFilters = () => {
    setPriceMin(''); setPriceMax('');
    setSearchParams({});
  };

  const hasFilters = category || search || minPrice || maxPrice;

  return (
    <div className={styles.shop}>
      <div className="container">
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1>{category ? category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) : search ? `Results for "${search}"` : 'All Products'}</h1>
            <p className={styles.count}>{total} products found</p>
          </div>
          <div className={styles.headerRight}>
            <button className="btn btn-ghost btn-sm" onClick={() => setFiltersOpen(!filtersOpen)}>
              <FiFilter size={15} /> Filters
            </button>
            <select
              className="form-input"
              style={{ width: 'auto', padding: '9px 14px', fontSize: 14 }}
              value={sort}
              onChange={e => setParam('sort', e.target.value)}
            >
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <div className={styles.layout}>
          {/* Sidebar */}
          <aside className={`${styles.sidebar} ${filtersOpen ? styles.open : ''}`}>
            <div className={styles.sidebarHead}>
              <h3>Filters</h3>
              {hasFilters && (
                <button className={styles.clearBtn} onClick={clearFilters}>
                  <FiX size={12} /> Clear all
                </button>
              )}
              <button className={styles.closeSidebar} onClick={() => setFiltersOpen(false)}><FiX /></button>
            </div>

            {/* Category */}
            <div className={styles.filterGroup}>
              <h4>Category</h4>
              {CATEGORIES.map(c => (
                <button
                  key={c.value}
                  className={`${styles.filterBtn} ${category === c.value ? styles.active : ''}`}
                  onClick={() => setParam('category', c.value)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Price */}
            <div className={styles.filterGroup}>
              <h4>Price Range (₹)</h4>
              <div className={styles.priceInputs}>
                <input
                  className="form-input" placeholder="Min" type="number"
                  value={priceMin} onChange={e => setPriceMin(e.target.value)}
                />
                <span>–</span>
                <input
                  className="form-input" placeholder="Max" type="number"
                  value={priceMax} onChange={e => setPriceMax(e.target.value)}
                />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 10, width: '100%' }} onClick={applyPrice}>
                Apply
              </button>
            </div>
          </aside>

          {/* Products */}
          <div className={styles.content}>
            {/* Active filters */}
            {hasFilters && (
              <div className={styles.activeTags}>
                {category && <span className={styles.tag}>{category} <button onClick={() => setParam('category', '')}>×</button></span>}
                {search && <span className={styles.tag}>"{search}" <button onClick={() => setParam('search', '')}>×</button></span>}
                {(minPrice || maxPrice) && <span className={styles.tag}>₹{minPrice || 0}–₹{maxPrice || '∞'} <button onClick={() => { setPriceMin(''); setPriceMax(''); const p = new URLSearchParams(searchParams); p.delete('minPrice'); p.delete('maxPrice'); setSearchParams(p); }}>×</button></span>}
              </div>
            )}

            {loading ? (
              <div className="page-loading"><div className="spinner" /></div>
            ) : products.length === 0 ? (
              <div className={styles.empty}>
                <p>😕 No products found</p>
                <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
              </div>
            ) : (
              <div className="products-grid">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className={styles.pagination}>
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    className={`${styles.pageBtn} ${page === p ? styles.activePage : ''}`}
                    onClick={() => { const np = new URLSearchParams(searchParams); np.set('page', p); setSearchParams(np); }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
