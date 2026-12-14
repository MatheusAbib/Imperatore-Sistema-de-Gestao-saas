import React from 'react';
import '../../assets/css/PageHeader.css';

export default function PageHeader({ className = 'page-header', children, ...props }) {
    return <div className={`${className} imp-page-header`} {...props}>{children}</div>;
}
