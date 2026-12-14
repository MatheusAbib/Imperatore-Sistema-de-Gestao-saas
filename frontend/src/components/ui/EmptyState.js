import React from 'react';
import '../../assets/css/Tabelas.css';

export default function EmptyState({ className = 'empty-state', children, ...props }) {
    return <div className={`imp-empty ${className}`} {...props}>{children}</div>;
}
