import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiX,
  FiSearch,
  FiLogOut,
  FiChevronDown,
} from "react-icons/fi";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, setCartOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setMenuOpen(false);
    }
  };

  const categories = [
    { label: "Protein", value: "protein" },
    { label: "Pre-Workout", value: "pre-workout" },
    { label: "Creatine", value: "creatine" },
    { label: "Vitamins", value: "vitamins" },
    { label: "Amino Acids", value: "amino-acids" },
    { label: "Recovery", value: "recovery" },
  ];

  return (
    <nav className={styles.nav}>
      <div className={styles.topBar}>
        <span>🚀 Free shipping on orders over ₹1999</span>
        <span>
          Use code <strong>POWER10</strong> for 10% off
        </span>
      </div>
      <div className={styles.main}>
        <div
          className="container"
          style={{ display: "flex", alignItems: "center", gap: 24 }}
        >
          <Link to="/" className={styles.logo}>
            <span className={styles.logoIcon}>🔱</span>
            IronStack
          </Link>

          <form className={styles.search} onSubmit={handleSearch}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search supplements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <div className={styles.actions}>
            <button
              className={styles.cartBtn}
              onClick={() => setCartOpen(true)}
            >
              <FiShoppingCart size={20} />
              {cartCount > 0 && (
                <span className={styles.badge}>{cartCount}</span>
              )}
            </button>

            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/admin" className={styles.adminBadge}>
                    ADMIN PANEL
                  </Link>
                )}
                <div className={styles.userMenu} ref={dropdownRef}>
                  <button
                    className={`${styles.userBtn} ${dropdownOpen ? styles.userBtnActive : ""}`}
                    onClick={() => setDropdownOpen((o) => !o)}
                  >
                    <FiUser size={18} />
                    <span>{user.name.split(" ")[0]}</span>
                    <FiChevronDown
                      size={14}
                      className={dropdownOpen ? styles.chevronUp : ""}
                    />
                  </button>
                  {dropdownOpen && (
                    <div className={styles.dropdown}>
                      <Link to="/profile" onClick={() => setDropdownOpen(false)}>
                        My Profile
                      </Link>
                      <Link to="/orders" onClick={() => setDropdownOpen(false)}>
                        My Orders
                      </Link>
                      {user.role === "admin" && (
                        <Link to="/admin" onClick={() => setDropdownOpen(false)}>
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          logout();
                          setDropdownOpen(false);
                        }}
                        className={styles.logoutBtn}
                      >
                        <FiLogOut size={14} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Sign In
              </Link>
            )}

            <button
              className={styles.menuToggle}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.catBar}>
        <div className="container" style={{ display: "flex", gap: 4 }}>
          <Link to="/shop" className={styles.catLink}>
            All Products
          </Link>
          {categories.map((c) => (
            <Link
              key={c.value}
              to={`/shop?category=${c.value}`}
              className={styles.catLink}
            >
              {c.label}
            </Link>
          ))}
          <Link to="/bmi" className={styles.catLink} style={{ marginLeft: 'auto', color: 'var(--accent)' }}>
            ⚖️ BMI Calculator
          </Link>
          <Link to="/muscle-lab" className={styles.catLink} style={{ color: 'var(--accent)' }}>
            🔱 Muscle Lab
          </Link>
        </div>

      </div>

      {menuOpen && (
        <div className={styles.mobileMenu}>
          <form className={styles.mobileSearch} onSubmit={handleSearch}>
            <FiSearch />
            <input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          <Link to="/shop" onClick={() => setMenuOpen(false)}>
            All Products
          </Link>
          {categories.map((c) => (
            <Link
              key={c.value}
              to={`/shop?category=${c.value}`}
              onClick={() => setMenuOpen(false)}
            >
              {c.label}
            </Link>
          ))}
          <Link to="/bmi" onClick={() => setMenuOpen(false)} style={{ color: 'var(--accent)' }}>
            ⚖️ BMI Calculator
          </Link>
          {!user && (
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="btn btn-primary"
              style={{ marginTop: 12 }}
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
