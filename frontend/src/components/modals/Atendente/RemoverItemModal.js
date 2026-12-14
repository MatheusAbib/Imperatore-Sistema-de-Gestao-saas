import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiTrash2, FiX } from 'react-icons/fi';

export default function RemoverItemModal({ confirmarRemocao, loadingAcao, setModalConfirmacao }) {
    return (
        <Modal className="modal" onClose={() => setModalConfirmacao(null)} >
                        <ModalHeader className="modal-header">
                            <h3>Confirmar</h3>
                            <ModalClose className="modal-close" onClick={() => setModalConfirmacao(null)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>Remover este item da comanda?</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalConfirmacao(null)}>
                                Cancelar
                            </Button>
                            <Button className="btn btn-danger" onClick={confirmarRemocao} disabled={loadingAcao}>
                                <FiTrash2 size={16} />
                                Remover
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}

