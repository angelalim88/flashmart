import React from 'react';

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-section">
                    <h4>Shop</h4>
                    <ul>
                        <li><a href="/" className="footer-link">All Products</a></li>
                        <li><a href="/flash-sale" className="footer-link">Flash Sales</a></li>
                        <li><a href="/cart" className="footer-link">Shopping Cart</a></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Support</h4>
                    <ul>
                        <li><a href="#" className="footer-link">Help Center</a></li>
                        <li><a href="#" className="footer-link">Contact Us</a></li>
                        <li><a href="#" className="footer-link">Track Order</a></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Legal</h4>
                    <ul>
                        <li><a href="#" className="footer-link">Privacy Policy</a></li>
                        <li><a href="#" className="footer-link">Terms of Service</a></li>
                        <li><a href="#" className="footer-link">Refund Policy</a></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Payment Methods</h4>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
                        <span style={{ padding: '8px 12px', background: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: '600', color: '#333' }}>💳 Credit Card</span>
                        <span style={{ padding: '8px 12px', background: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: '600', color: '#333' }}>🏦 Bank Transfer</span>
                        <span style={{ padding: '8px 12px', background: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: '600', color: '#333' }}>📱 GoPay</span>
                        <span style={{ padding: '8px 12px', background: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: '600', color: '#333' }}>📲 QRIS</span>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; 2026 FlashMart. All rights reserved. Built with ⚡ for high-performance e-commerce.</p>
            </div>
        </footer>
    );
}

export default Footer;
