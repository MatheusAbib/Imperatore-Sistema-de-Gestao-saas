import React from 'react';
import { FiX, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter, ModalClose } from '../ui';
import '../../assets/css/DetalhesRegistros.css';
export default function DetalhesRegistroModal({titulo,nome,campos,onClose,onEditar,onExcluir,children}) {
    return <Modal className="modal modal-large" onClose={onClose}><ModalHeader><h3>{titulo}</h3><ModalClose onClick={onClose}><FiX size={20}/></ModalClose></ModalHeader><ModalBody><h4 className="imp-detail-name">{nome}</h4><div className="imp-detail-fields">{campos.map(([label,value])=><div key={label}><small>{label}</small><strong>{value ?? 'Não informado'}</strong></div>)}</div>{children}</ModalBody><ModalFooter>{onExcluir && <Button className="btn btn-danger imp-detail-delete" onClick={onExcluir}><FiTrash2 size={16}/>Excluir</Button>}{onEditar && <Button className="btn btn-primary" onClick={onEditar}><FiEdit2 size={16}/>Editar</Button>}</ModalFooter></Modal>;
}

