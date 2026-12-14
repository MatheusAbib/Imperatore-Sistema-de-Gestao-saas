import React from 'react';

export default function FormField({ className = 'form-group', children, ...props }) {
    return <div className={className} {...props}>{children}</div>;
}
