import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX } from 'react-icons/fi';

export default function FecharComandaModal({ comandaAtual, confirmarFecharComanda, loadingAcao, setModalFecharComanda, totalComanda }) {
    return (
        <Modal className="modal" onClose={() => setModalFecharComanda(false)} >
                        <ModalHeader className="modal-header">
                            <h3>Fechar Comanda</h3>
                            <ModalClose className="modal-close" onClick={() => setModalFecharComanda(false)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>Tem certeza que deseja fechar a comanda da <strong>Mesa {comandaAtual.numero_mesa}</strong>?</p>
                            <p className="text-muted">Total: R$ {totalComanda.toFixed(2)}</p>
                            <p className="text-muted">Esta ação não pode ser desfeita.</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalFecharComanda(false)}>
                                Cancelar
                            </Button>
                            <Button className="btn btn-danger" onClick={confirmarFecharComanda} disabled={loadingAcao}>
                                <FiX size={16} />
                                Fechar Comanda
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}

