import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

function Home({ cart, addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchProducts();
  }, [page]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/products?page=${page}&limit=12`);
      setProducts(response.data.products || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 0' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ marginBottom: '8px' }}>All Products</h1>
        <p style={{ color: 'var(--text-gray)', fontSize: '16px' }}>
          Discover our complete collection of premium electronics and gadgets
        </p>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No products available</h3>
          <p>Check back later for new arrivals!</p>
        </div>
      ) : (
        <>
          <div className="grid grid-2" style={{ marginBottom: '40px' }}>
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={{ ...product, category: 'Electronics' }}
                onAddToCart={addToCart}
                cartQuantity={cart[product.id] || 0}
                isFlashSale={false}
              />
            ))}
          </div>

          {/* Pagination Dots */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '16px',
              marginTop: '40px'
            }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary btn-sm"
                style={{ minWidth: '100px' }}
              >
                ← Previous
              </button>

              <div style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center'
              }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    style={{
                      width: page === pageNum ? '32px' : '12px',
                      height: '12px',
                      borderRadius: '6px',
                      border: 'none',
                      background: page === pageNum ? 'var(--primary-orange)' : 'var(--border-gray)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    aria-label={`Page ${pageNum}`}
                  />
                ))}
              </div>

              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-secondary btn-sm"
                style={{ minWidth: '100px' }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
