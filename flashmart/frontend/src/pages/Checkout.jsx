import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../components/Button';

function Checkout() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState('gopay');

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/orders/${orderId}`);
      setOrder(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching order:', error);
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'gopay', name: 'GoPay', icon: '📱', description: 'E-wallet payment' },
    { id: 'qris', name: 'QRIS', icon: '📲', description: 'Scan QR code' },
    { id: 'bank', name: 'Bank Transfer', icon: '🏦', description: 'Transfer to our account' },
    { id: 'credit', name: 'Credit Card', icon: '💳', description: 'Visa, Mastercard, etc.' }
  ];

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="loading">Loading order details...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '80px 0' }}>
        <div className="empty-state">
          <div className="empty-state-icon">❌</div>
          <h2>Order not found</h2>
          <p style={{ marginBottom: '24px' }}>This order doesn't exist or has been removed.</p>
          <Button variant="primary" onClick={() => navigate('/')}>
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--light-gray)', minHeight: '100vh', paddingBottom: '40px' }}>
      <div className="container" style={{ padding: '40px 0' }}>
        {/* Breadcrumb */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '32px',
          fontSize: '14px',
          color: 'var(--text-gray)'
        }}>
          <span style={{ cursor: 'pointer', color: 'var(--primary-orange)' }} onClick={() => navigate('/cart')}>Cart</span>
          <span>→</span>
          <span style={{ cursor: 'pointer' }}>Shipping</span>
          <span>→</span>
          <span style={{ fontWeight: '600', color: 'var(--text-dark)' }}>Payment</span>
        </div>

        <h1 style={{ marginBottom: '32px' }}>💳 Payment</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '32px' }}>
          {/* Payment Methods */}
          <div>
            <div style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '32px',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: '24px'
            }}>
              <h3 style={{ marginBottom: '24px' }}>Select Payment Method</h3>

              <div style={{ display: 'grid', gap: '16px' }}>
                {paymentMethods.map(method => (
                  <div
                    key={method.id}
                    onClick={() => setSelectedPayment(method.id)}
                    style={{
                      border: selectedPayment === method.id
                        ? '2px solid var(--primary-orange)'
                        : '2px solid var(--border-gray)',
                      borderRadius: 'var(--radius-md)',
                      padding: '20px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      transition: 'all 0.2s ease',
                      background: selectedPayment === method.id ? '#FFF3E0' : 'white',
                      position: 'relative'
                    }}
                  >
                    <span style={{ fontSize: '32px' }}>{method.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '16px', marginBottom: '4px' }}>
                        {method.name}
                      </div>
                      <div style={{ fontSize: '14px', color: 'var(--text-gray)' }}>
                        {method.description}
                      </div>
                    </div>
                    {selectedPayment === method.id && (
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'var(--primary-orange)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '16px'
                      }}>
                        ✓
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Security Disclaimer */}
            <div style={{
              background: '#E8F5E9',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              gap: '12px',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '24px' }}>🔒</span>
              <div style={{ fontSize: '14px', color: 'var(--success-green)' }}>
                <strong>Secure Payment</strong>
                <div>Your payment information is encrypted and secure.</div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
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

              {/* Order Items */}
              <div style={{ marginBottom: '20px' }}>
                {order.items?.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      marginBottom: '12px',
                      paddingBottom: '12px',
                      borderBottom: index < order.items.length - 1 ? '1px solid var(--border-gray)' : 'none'
                    }}
                  >
                    <div style={{
                      width: '50px',
                      height: '50px',
                      background: 'var(--light-gray)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px'
                    }}>
                      📦
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
                        {item.product_name || `Product #${item.product_id}`}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-gray)' }}>
                        Qty: {item.quantity}
                      </div>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600' }}>
                      Rp {item.subtotal?.toLocaleString('id-ID')}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                  <span style={{ color: 'var(--text-gray)' }}>Subtotal:</span>
                  <span>Rp {(order.total_amount / 1.11).toLocaleString('id-ID')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                  <span style={{ color: 'var(--text-gray)' }}>Shipping Fee:</span>
                  <span style={{ color: 'var(--success-green)', fontWeight: '600' }}>FREE</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                  <span style={{ color: 'var(--text-gray)' }}>Platform Fee:</span>
                  <span>Rp 0</span>
                </div>
              </div>

              {/* Total */}
              <div style={{
                borderTop: '2px solid var(--border-gray)',
                paddingTop: '16px',
                marginBottom: '24px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '16px', fontWeight: '700' }}>Total Amount:</span>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary-orange)' }}>
                      Rp {order.total_amount?.toLocaleString('id-ID')}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-gray)' }}>
                      VAT INCLUDED
                    </div>
                  </div>
                </div>
              </div>

              <Button
                variant="primary"
                fullWidth
                size="lg"
                icon="→"
                onClick={() => {
                  alert(`Processing payment via ${paymentMethods.find(m => m.id === selectedPayment)?.name}...`);
                  setTimeout(() => navigate('/'), 2000);
                }}
              >
                Pay Now
              </Button>

              {/* Order Info */}
              <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--border-gray)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-gray)', marginBottom: '8px' }}>
                  <strong>Order ID:</strong> #{order.id}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-gray)' }}>
                  <strong>Status:</strong> <span style={{ color: 'var(--success-green)' }}>{order.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Responsive */}
        <style>{`
          @media (max-width: 768px) {
            .container > div:nth-child(3) {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
}

export default Checkout;
