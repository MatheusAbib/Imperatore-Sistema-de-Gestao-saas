import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiArchive, FiX } from 'react-icons/fi';

export default function ExcluirProdutoModal({ confirmarExclusao, modalConfirmacao, setModalConfirmacao }) {
    return (
        <Modal className="modal" onClose={() => setModalConfirmacao(null)} >
                        <ModalHeader className="modal-header">
                            <h3>Arquivar produto</h3>
                            <ModalClose className="modal-close" onClick={() => setModalConfirmacao(null)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>Tem certeza que deseja arquivar o produto <strong>"{modalConfirmacao.nome}"</strong>?</p>
                            <p className="text-muted">A ficha técnica e o histórico serão preservados. Você poderá restaurar este produto posteriormente.</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalConfirmacao(null)}>
                                Cancelar
                            </Button>
                            <Button className="btn btn-danger" onClick={confirmarExclusao}>
                                <FiArchive size={16} />
                                Arquivar
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}

