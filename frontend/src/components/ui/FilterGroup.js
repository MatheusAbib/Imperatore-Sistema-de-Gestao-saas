import React from 'react';
import '../../assets/css/Tabelas.css';

export default function FilterGroup({ className = 'filter-group', children, ...props }) {
    return <div className={`imp-filters ${className}`} {...props}>{children}</div>;
}
