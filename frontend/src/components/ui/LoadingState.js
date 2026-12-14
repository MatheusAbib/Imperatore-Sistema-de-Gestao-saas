import React from 'react';

export default function LoadingState({ className = 'loading-container', children, ...props }) {
    return <div className={className} {...props}>{children}</div>;
}
