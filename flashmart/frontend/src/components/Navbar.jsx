import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ cartCount = 0 }) {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span>⚡</span>
          <span>FlashMart</span>
        </Link>
        
        <ul className="navbar-nav">
          <li>
            <Link 
              to="/" 
              className={`navbar-link ${isActive('/') ? 'active' : ''}`}
            >
              <span>🏠</span>
              <span>Home</span>
            </Link>
          </li>
          <li>
            <Link 
              to="/flash-sale" 
              className={`navbar-link ${isActive('/flash-sale') ? 'active' : ''}`}
            >
              <span>🔥</span>
              <span>Flash Sale</span>
            </Link>
          </li>
          <li>
            <Link 
              to="/cart" 
              className={`navbar-link ${isActive('/cart') ? 'active' : ''}`}
            >
              <span className="cart-badge">
                🛒
                {cartCount > 0 && (
                  <span className="cart-badge-count">{cartCount}</span>
                )}
              </span>
              <span>Cart</span>
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
