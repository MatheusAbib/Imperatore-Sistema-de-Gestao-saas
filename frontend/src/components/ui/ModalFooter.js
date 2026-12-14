import React from 'react';

export default function ModalFooter({ className = 'modal-footer', children, ...props }) {
    return <div className={className} {...props}>{children}</div>;
}
