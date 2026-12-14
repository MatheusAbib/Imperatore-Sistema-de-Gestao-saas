import React from 'react';

export default function IconButton({ className = 'btn-icon', children, title, ...props }) {
    return <button type="button" className={className} title={title} aria-label={title} {...props}>{children}</button>;
}
