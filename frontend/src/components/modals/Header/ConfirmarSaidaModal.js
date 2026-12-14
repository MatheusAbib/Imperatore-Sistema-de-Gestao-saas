import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX } from 'react-icons/fi';
import { FiLogOut } from 'react-icons/fi';

export default function ConfirmarSaidaModal({ confirmarLogout, setModalLogout }) {
    return (
        <Modal className="modal" onClose={() => setModalLogout(false)} >
                        <ModalHeader className="modal-header">
                            <h3>Confirmar Saída</h3>
                            <ModalClose className="modal-close" onClick={() => setModalLogout(false)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>Tem certeza que deseja sair?</p>
                            <p className="text-muted">Você será desconectado do sistema.</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalLogout(false)}>
                                Cancelar
                            </Button>
                            <Button className="btn btn-danger" onClick={confirmarLogout}>
                                <FiLogOut size={16} style={{ marginRight: 6 }} />
                                Sair
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}

