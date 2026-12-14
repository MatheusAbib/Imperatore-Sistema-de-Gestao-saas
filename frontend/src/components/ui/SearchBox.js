import React from 'react';
import '../../assets/css/Tabelas.css';

export default function SearchBox({ className = 'search-box', children, ...props }) {
    return <div className={`imp-search ${className}`} {...props}>{children}</div>;
}
