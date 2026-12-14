import React from 'react';

export default function Badge({ className = 'badge', children, ...props }) {
    return <span className={className} {...props}>{children}</span>;
}
