import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import CountdownTimer from '../components/CountdownTimer';

function FlashSale({ cart, addToCart }) {
  const [flashSales, setFlashSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All Deals');

  const categories = ['All Deals', 'Electronics', 'Beauty', 'Apparel', 'Home'];

  // Get the latest end time from all flash sales for global countdown
  const getGlobalEndTime = () => {
    if (flashSales.length === 0) return null;
    const latestEndTime = flashSales.reduce((latest, sale) => {
      const saleEnd = new Date(sale.end_time);
      return saleEnd > latest ? saleEnd : latest;
    }, new Date(flashSales[0].end_time));
    return latestEndTime.toISOString();
  };

  useEffect(() => {
    fetchFlashSales();
  }, []);

  const fetchFlashSales = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:8080/api/flash-sales');
      setFlashSales(response.data || []);
    } catch (error) {
      console.error('Error fetching flash sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = selectedCategory === 'All Deals'
    ? flashSales
    : flashSales.filter(sale => sale.category === selectedCategory);

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="loading">Loading flash sales...</div>
      </div>
    );
  }

  return (
    <div style={{ background: 'linear-gradient(135deg, #FFF3E0 0%, #FFEBEE 100%)', minHeight: '100vh', paddingBottom: '40px' }}>
      <div className="container" style={{ padding: '40px 0' }}>
        {/* Header with Global Countdown */}
        <div style={{
          background: 'var(--card-bg)',
          padding: '32px',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '32px',
          boxShadow: 'var(--shadow-lg)',
          textAlign: 'center'
        }}>
          <h1 style={{ marginBottom: '8px', color: 'var(--primary-orange)' }}>
            ⚡ Flash Sale - Limited Time Offers!
          </h1>
          <p style={{ color: 'var(--text-gray)', marginBottom: '24px' }}>
            Hurry up! Grab these amazing deals before they're gone
          </p>

          {getGlobalEndTime() && (
            <div>
              <p style={{ fontSize: '14px', color: 'var(--text-gray)', marginBottom: '12px', textTransform: 'uppercase', fontWeight: '600' }}>
                Sale Ends In
              </p>
              <CountdownTimer endTime={getGlobalEndTime()} />
            </div>
          )}
        </div>

        {/* Category Filters */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '32px',
          overflowX: 'auto',
          paddingBottom: '8px'
        }}>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: '12px 24px',
                border: selectedCategory === category ? '2px solid var(--primary-orange)' : '2px solid var(--border-gray)',
                background: selectedCategory === category ? 'var(--primary-orange)' : 'white',
                color: selectedCategory === category ? 'white' : 'var(--text-dark)',
                borderRadius: 'var(--radius-full)',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
                fontSize: '14px'
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Flash Sale Products Grid */}
        {filteredSales.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔥</div>
            <h3>No flash sales available</h3>
            <p>
              {selectedCategory !== 'All Deals'
                ? `No ${selectedCategory} flash sales at the moment. Try other categories!`
                : 'Check back later for exciting deals!'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-auto" style={{ gap: '24px' }}>
            {filteredSales.map(sale => {
              // Transform flash sale data to product format
              const productData = {
                id: sale.product_id,
                product_id: sale.product_id,
                name: sale.product_name,
                product_name: sale.product_name,
                original_price: sale.original_price,
                flash_price: sale.flash_price,
                price: sale.flash_price,
                discount_percent: sale.discount_percent,
                stock_available: sale.stock_available,
                stock_limit: sale.stock_limit,
                image_url: sale.image_url || `https://via.placeholder.com/400x250?text=${encodeURIComponent(sale.product_name)}`,
                category: sale.category || selectedCategory
              };

              return (
                <div
                  key={sale.id}
                  style={{
                    background: 'white',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-md)',
                    border: '3px solid var(--primary-orange)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                  }}
                >
                  <ProductCard
                    product={productData}
                    onAddToCart={addToCart}
                    cartQuantity={cart[sale.product_id] || 0}
                    isFlashSale={true}
                    showDiscount={true}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Info Banner */}
        {flashSales.length > 0 && (
          <div style={{
            background: 'var(--dark-bg)',
            color: 'white',
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            marginTop: '40px',
            textAlign: 'center'
          }}>
            <h3 style={{ color: 'white', marginBottom: '8px' }}>💡 Pro Tip</h3>
            <p style={{ margin: 0, opacity: 0.9 }}>
              Flash sale items have limited stock! Add them to cart now before they run out.
              Free shipping on all flash sale purchases!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FlashSale;
