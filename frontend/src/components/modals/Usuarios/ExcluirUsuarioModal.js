import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiTrash2, FiX } from 'react-icons/fi';

export default function ExcluirUsuarioModal({ confirmarExclusao, modalConfirmacao, setModalConfirmacao }) {
    return (
        <Modal className="modal" onClose={() => setModalConfirmacao(null)} >
                        <ModalHeader className="modal-header">
                            <h3>Confirmar Exclusão</h3>
                            <ModalClose className="modal-close" onClick={() => setModalConfirmacao(null)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>Tem certeza que deseja excluir o usuário</p>
                            <p><strong>"{modalConfirmacao.nome}"</strong>?</p>
                            <p className="text-muted" style={{ fontSize: 12 }}>Esta ação não pode ser desfeita.</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalConfirmacao(null)}>
                                Cancelar
                            </Button>
                            <Button className="btn btn-danger" onClick={confirmarExclusao}>
                                <FiTrash2 size={16} />
                                Excluir
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}

