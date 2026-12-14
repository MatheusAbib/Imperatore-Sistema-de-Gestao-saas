import React from 'react';
import '../../assets/css/Cards.css';

export default function StatCard({ className = 'card status-card', children, ...props }) {
    return <div className={`imp-card ${className}`} {...props}>{children}</div>;
}
