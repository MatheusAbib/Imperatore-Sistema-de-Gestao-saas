import React from 'react';
import { FiLayers, FiAlertCircle, FiEdit2, FiPlus, FiEye } from 'react-icons/fi';

export default function ModalHeader({ className = 'modal-header', children, ...props }) {
    const items = React.Children.toArray(children);
    const heading = items.find(item => item.type === 'h3');
    const title = React.Children.toArray(heading?.props.children).filter(item => typeof item === 'string').join(' ');
    const Icon = /confirmar|exclusão|remoção|limpar/i.test(title) ? FiAlertCircle : /editar/i.test(title) ? FiEdit2 : /novo|registrar/i.test(title) ? FiPlus : /detalhes|prévia/i.test(title) ? FiEye : FiLayers;
    return <div className={className} {...props}><span className="imp-modal-heading-icon"><Icon size={20} /></span>{children}</div>;
}
