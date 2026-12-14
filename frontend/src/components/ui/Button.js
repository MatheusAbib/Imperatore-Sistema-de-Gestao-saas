import React, { useContext } from 'react';
import { FiX, FiCheck, FiPlus, FiTrash2, FiLogOut, FiLoader, FiEdit2, FiEye } from 'react-icons/fi';
import { ModalContext } from './Modal';

export default function Button({ className = 'btn', children, onClick, disabled, ...props }) {
    const modal = useContext(ModalContext);
    if (!modal) return <button className={className} onClick={onClick} disabled={disabled} {...props}>{children}</button>;
    const items = React.Children.toArray(children);
    const text = items.filter(item => typeof item === 'string').join(' ').trim();
    const secondary = className.includes('btn-secondary');
    const action = className.includes('btn-primary') || className.includes('btn-danger') || className.includes('btn-success');
    const hasIcon = items.some(item => React.isValidElement(item));
    const Icon = /cancelar|fechar/i.test(text) ? FiX : /sair/i.test(text) ? FiLogOut : /excluir|remover|limpar/i.test(text) ? FiTrash2 : /editar/i.test(text) ? FiEdit2 : /consultar|visualizar|^ver\b/i.test(text) ? FiEye : /cadastrar|adicionar|registrar/i.test(text) ? FiPlus : FiCheck;
    const processing = action && (modal.busy || /salvando|registrando|excluindo|removendo/i.test(text));
    return <button {...props} className={className} disabled={disabled || modal.busy || (props.type === 'submit' && modal.formValid === false)} onClick={onClick && action ? event => modal.run(() => onClick(event)) : onClick}>
        {processing ? <FiLoader className="imp-modal-spinner" size={16} /> : !hasIcon && (action || secondary) ? <Icon size={16} /> : null}{processing ? 'Processando...' : children}
    </button>;
}
