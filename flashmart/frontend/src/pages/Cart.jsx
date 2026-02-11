import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';

function Cart({ cart, updateCartQuantity, removeFromCart, clearCart }) {
    const [products, setProducts] = useState({});
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Fetch product details for cart items
    useEffect(() => {
        const fetchProductDetails = async () => {
            setLoading(true);
            try {
                const productIds = Object.keys(cart);
                const productPromises = productIds.map(id =>
                    axios.get(`http://localhost:8080/api/products/${id}`)
                        .catch(() => null)
                );
                const results = await Promise.all(productPromises);

                const productsMap = {};
                results.forEach((response, index) => {
                    if (response && response.data) {
                        productsMap[productIds[index]] = response.data;
                    }
                });

                setProducts(productsMap);
            } catch (error) {
                console.error('Error fetching product details:', error);
            } finally {
                setLoading(false);
            }
        };

        if (Object.keys(cart).length > 0) {
            fetchProductDetails();
        } else {
            setLoading(false);
        }
    }, [cart]);

    const calculateSubtotal = () => {
        return Object.entries(cart).reduce((sum, [productId, quantity]) => {
            const product = products[productId];
            if (product) {
                const price = product.flash_price || product.price;
                return sum + (price * quantity);
            }
            return sum;
        }, 0);
    };

    const subtotal = calculateSubtotal();
    const shipping = subtotal > 0 ? (subtotal > 500000 ? 0 : 25000) : 0;
    const tax = subtotal * 0.11;
    const total = subtotal + shipping + tax;

    const handleCheckout = async () => {
        const items = Object.entries(cart).map(([productId, quantity]) => ({
            product_id: parseInt(productId),
            quantity
        }));

        if (items.length === 0) {
            alert('Cart is empty!');
            return;
        }

        try {
            const response = await axios.post('http://localhost:8080/api/orders', { items });
            clearCart();
            navigate(`/checkout/${response.data.order_id}`);
        } catch (error) {
            alert('Checkout failed: ' + (error.response?.data?.error || error.message));
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ padding: '40px 0' }}>
                <div className="loading">Loading cart...</div>
            </div>
        );
    }

    if (Object.keys(cart).length === 0) {
        return (
            <div className="container" style={{ padding: '80px 0' }}>
                <div className="empty-state">
                    <div className="empty-state-icon">🛒</div>
                    <h2>Your cart is empty</h2>
                    <p style={{ marginBottom: '24px' }}>Add some products to get started!</p>
                    <Button
                        variant="primary"
                        onClick={() => navigate('/')}
                        icon="🏠"
                    >
                        Continue Shopping
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '40px 0' }}>
            <h1 style={{ marginBottom: '32px' }}>
                🛒 Your Cart ({Object.values(cart).reduce((sum, qty) => sum + qty, 0)} items)
            </h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '32px' }}>
                {/* Cart Items */}
                <div>
                    {/* Regular Items Section */}
                    <div style={{
                        background: 'white',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        marginBottom: '24px',
                        boxShadow: 'var(--shadow-sm)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                            <span style={{ fontSize: '20px' }}>🛍️</span>
                            <h3 style={{ margin: 0 }}>Regular Items</h3>
                        </div>

                        {Object.entries(cart).map(([productId, quantity]) => {
                            const product = products[productId];
                            if (!product) return null;

                            return (
                                <div
                                    key={productId}
                                    style={{
                                        display: 'flex',
                                        gap: '20px',
                                        padding: '20px 0',
                                        borderBottom: '1px solid var(--border-gray)'
                                    }}
                                >
                                    {/* Product Image */}
                                    <img
                                        src={product.image_url || 'https://via.placeholder.com/100'}
                                        alt={product.name}
                                        style={{
                                            width: '100px',
                                            height: '100px',
                                            objectFit: 'cover',
                                            borderRadius: 'var(--radius-md)'
                                        }}
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/100?text=Product';
                                        }}
                                    />

                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>
                                            {product.name}
                                            {product.is_flash_sale && (
                                                <span style={{
                                                    marginLeft: '8px',
                                                    padding: '4px 8px',
                                                    background: 'var(--primary-orange)',
                                                    color: 'white',
                                                    fontSize: '12px',
                                                    borderRadius: '4px',
                                                    fontWeight: '600'
                                                }}>⚡ FLASH SALE</span>
                                            )}
                                        </h4>
                                        <p style={{ color: 'var(--text-gray)', fontSize: '14px', margin: '0 0 12px 0' }}>
                                            {product.description}
                                        </p>
                                        {product.is_flash_sale && product.price && (
                                            <div style={{ textDecoration: 'line-through', color: 'var(--text-gray)', fontSize: '14px' }}>
                                                Rp {product.price?.toLocaleString('id-ID')}
                                            </div>
                                        )}
                                        <div className="price" style={{ fontSize: '20px', color: 'var(--primary-orange)' }}>
                                            Rp {(product.flash_price || product.price)?.toLocaleString('id-ID')}
                                        </div>
                                    </div>

                                    {/* Quantity Controls */}
                                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                        <button
                                            onClick={() => removeFromCart(productId)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                color: 'var(--text-gray)',
                                                cursor: 'pointer',
                                                fontSize: '20px',
                                                padding: '4px'
                                            }}
                                            title="Remove item"
                                        >
                                            🗑️
                                        </button>

                                        <div className="quantity-control">
                                            <button
                                                className="quantity-btn"
                                                onClick={() => updateCartQuantity(productId, quantity - 1)}
                                            >
                                                -
                                            </button>
                                            <input
                                                type="number"
                                                className="quantity-input"
                                                value={quantity}
                                                onChange={(e) => updateCartQuantity(productId, parseInt(e.target.value) || 0)}
                                                min="0"
                                            />
                                            <button
                                                className="quantity-btn"
                                                onClick={() => updateCartQuantity(productId, quantity + 1)}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <div style={{ fontSize: '16px', fontWeight: '600', marginTop: '8px' }}>
                                            Rp {((product.flash_price || product.price) * quantity).toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Order Summary Sidebar */}
                <div>
                    <div style={{
                        background: 'white',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        boxShadow: 'var(--shadow-md)',
                        position: 'sticky',
                        top: '100px'
                    }}>
                        <h3 style={{ marginBottom: '20px' }}>Order Summary</h3>

                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <span style={{ color: 'var(--text-gray)' }}>Subtotal:</span>
                                <span style={{ fontWeight: '600' }}>Rp {subtotal.toLocaleString('id-ID')}</span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <span style={{ color: 'var(--text-gray)' }}>Shipping Fee:</span>
                                <span style={{ fontWeight: '600', color: shipping === 0 ? 'var(--success-green)' : 'inherit' }}>
                                    {shipping === 0 ? 'FREE' : `Rp ${shipping.toLocaleString('id-ID')}`}
                                </span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <span style={{ color: 'var(--text-gray)' }}>Tax (11% VAT):</span>
                                <span style={{ fontWeight: '600' }}>Rp {tax.toLocaleString('id-ID')}</span>
                            </div>

                            {shipping === 0 && subtotal > 500000 && (
                                <div style={{
                                    background: '#E8F5E9',
                                    padding: '12px',
                                    borderRadius: 'var(--radius-md)',
                                    marginTop: '12px',
                                    fontSize: '14px',
                                    color: 'var(--success-green)',
                                    fontWeight: '600'
                                }}>
                                    🎉 You get FREE shipping!
                                </div>
                            )}
                        </div>

                        <div style={{
                            borderTop: '2px solid var(--border-gray)',
                            paddingTop: '16px',
                            marginBottom: '24px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '18px', fontWeight: '700' }}>TOTAL:</span>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary-orange)' }}>
                                        Rp {total.toLocaleString('id-ID')}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-gray)' }}>
                                        VAT INCLUDED
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="primary"
                            fullWidth
                            size="lg"
                            onClick={handleCheckout}
                        >
                            CHECKOUT NOW →
                        </Button>

                        <button
                            onClick={() => navigate('/')}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--primary-orange)',
                                width: '100%',
                                padding: '12px',
                                marginTop: '12px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '14px'
                            }}
                        >
                            ← Continue Shopping
                        </button>

                        {/* Payment Methods */}
                        <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-gray)' }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-gray)', marginBottom: '12px', textAlign: 'center' }}>
                                We Accept
                            </p>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                <span style={{ padding: '6px 10px', background: 'var(--light-gray)', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>💳 Credit Card</span>
                                <span style={{ padding: '6px 10px', background: 'var(--light-gray)', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>🏦 Bank</span>
                                <span style={{ padding: '6px 10px', background: 'var(--light-gray)', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>📱 GoPay</span>
                                <span style={{ padding: '6px 10px', background: 'var(--light-gray)', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>📲 QRIS</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Responsive Note */}
            <style>{`
        @media (max-width: 768px) {
          .container > div:first-of-type {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
        </div>
    );
}

export default Cart;
