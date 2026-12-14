import React from 'react';
import '../../assets/css/Tabelas.css';

export default function Pagination({ className = 'pagination', children, ...props }) {
    return <div className={`imp-pagination ${className}`} {...props}>{children}</div>;
}
