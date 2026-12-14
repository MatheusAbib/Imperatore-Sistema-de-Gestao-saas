import React from 'react';
import '../../assets/css/Tabelas.css';

export default function DataTable({ className = 'table-responsive', children, ...props }) {
    return <div className={`imp-table ${className}`} {...props}>{children}</div>;
}
