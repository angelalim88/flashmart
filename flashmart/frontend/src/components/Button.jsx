import React from 'react';

function Button({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    onClick,
    disabled = false,
    type = 'button',
    icon = null
}) {
    const baseClass = 'btn';
    const variantClass = `btn-${variant}`;
    const sizeClass = size !== 'md' ? `btn-${size}` : '';
    const fullWidthClass = fullWidth ? 'btn-full' : '';

    const className = [baseClass, variantClass, sizeClass, fullWidthClass]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            type={type}
            className={className}
            onClick={onClick}
            disabled={disabled}
        >
            {icon && <span>{icon}</span>}
            {children}
        </button>
    );
}

export default Button;
