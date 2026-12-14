import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiTrash2, FiX } from 'react-icons/fi';

export default function ExcluirLoteModal({ confirmarExclusao, loading, modalConfirmacao, setModalConfirmacao }) {
    return (
        <Modal className="modal" onClose={() => setModalConfirmacao(null)} >
                        <ModalHeader className="modal-header">
                            <h3>Confirmar Exclusão</h3>
                            <ModalClose className="modal-close" onClick={() => setModalConfirmacao(null)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>
                                Tem certeza que deseja excluir
                                <br />
                                <strong>"{modalConfirmacao.nome}"</strong>, 
                                lote: <strong>"{modalConfirmacao.lote}"</strong>?
                            </p>
                            <p className="text-muted">Esta ação não pode ser desfeita.</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalConfirmacao(null)}>
                                Cancelar
                            </Button>
                            <Button className="btn btn-danger" onClick={confirmarExclusao} disabled={loading}>
                                <FiTrash2 size={16} />
                                Excluir
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}

