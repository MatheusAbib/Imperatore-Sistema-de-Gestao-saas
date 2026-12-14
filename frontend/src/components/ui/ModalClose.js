import React, { useContext } from 'react';
import { ModalContext } from './Modal';

export default function ModalClose({ className = 'modal-close', children, disabled, ...props }) {
    const modal = useContext(ModalContext);
    return <button type="button" aria-label="Fechar modal" className={className} {...props} disabled={disabled || modal?.busy}>{children}</button>;
}
