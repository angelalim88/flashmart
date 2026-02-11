import React from 'react';
import Button from './Button';

function ProductCard({
    product,
    onAddToCart,
    isFlashSale = false,
    cartQuantity = 0,
    showDiscount = false
}) {
    const displayPrice = isFlashSale && product.flash_price ? product.flash_price : product.price;
    const hasDiscount = isFlashSale && product.discount_percent;

    return (
        <div className="card card-product">
            {hasDiscount && (
                <span className="badge-discount">
                    {product.discount_percent}% OFF
                </span>
            )}

            {product.image_url && (
                <img
                    src={product.image_url}
                    alt={product.name || product.product_name}
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x250?text=FlashMart+Product';
                    }}
                />
            )}

            <div style={{ marginTop: '12px' }}>
                {product.category && (
                    <span style={{
                        fontSize: '12px',
                        color: 'var(--text-gray)',
                        textTransform: 'uppercase',
                        fontWeight: '600',
                        letterSpacing: '0.5px'
                    }}>
                        {product.category}
                    </span>
                )}

                <h3 style={{ margin: '8px 0', fontSize: '18px' }}>
                    {product.name || product.product_name}
                </h3>

                {product.description && (
                    <p style={{ color: 'var(--text-gray)', fontSize: '14px', marginBottom: '12px' }}>
                        {product.description}
                    </p>
                )}

                <div style={{ marginBottom: '12px' }}>
                    {isFlashSale && product.original_price && (
                        <div className="price-original">
                            Rp {product.original_price.toLocaleString('id-ID')}
                        </div>
                    )}
                    <div className={`price ${isFlashSale ? 'price-flash' : ''}`}>
                        Rp {displayPrice?.toLocaleString('id-ID')}
                    </div>
                </div>

                {isFlashSale && product.stock_available !== undefined && (
                    <div style={{
                        fontSize: '14px',
                        color: 'var(--text-gray)',
                        marginBottom: '12px'
                    }}>
                        📦 {product.stock_available} / {product.stock_limit} available
                    </div>
                )}

                {!isFlashSale && product.stock !== undefined && (
                    <div style={{
                        fontSize: '14px',
                        color: 'var(--text-gray)',
                        marginBottom: '12px'
                    }}>
                        Stock: {product.stock}
                    </div>
                )}

                <Button
                    variant="primary"
                    fullWidth
                    onClick={() => onAddToCart(product.id || product.product_id)}
                    disabled={
                        (isFlashSale && product.stock_available === 0) ||
                        (!isFlashSale && product.stock === 0)
                    }
                >
                    {isFlashSale && product.stock_available === 0 ? '❌ SOLD OUT' :
                        !isFlashSale && product.stock === 0 ? '❌ OUT OF STOCK' :
                            cartQuantity > 0 ? `🛒 Add to Cart (${cartQuantity})` :
                                isFlashSale ? '⚡ Buy Now' : '🛒 Add to Cart'}
                </Button>
            </div>
        </div>
    );
}

export default ProductCard;
