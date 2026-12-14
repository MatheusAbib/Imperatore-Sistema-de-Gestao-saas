import React from 'react';

export default function ModalBody({ className = 'modal-body', children, ...props }) {
    return <div className={className} {...props}>{children}</div>;
}
