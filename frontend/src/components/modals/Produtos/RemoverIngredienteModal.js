import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiTrash2, FiX } from 'react-icons/fi';

export default function RemoverIngredienteModal({ confirmarRemocaoIngrediente, modalRemoverIngrediente, setModalRemoverIngrediente }) {
    return (
        <Modal className="modal" onClose={() => setModalRemoverIngrediente(null)} >
                        <ModalHeader className="modal-header">
                            <h3>Confirmar Remoção</h3>
                            <ModalClose className="modal-close" onClick={() => setModalRemoverIngrediente(null)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>
                                Tem certeza que deseja remover <strong>"{modalRemoverIngrediente.nome}"</strong> 
                                do produto <strong>"{modalRemoverIngrediente.produtoNome}"</strong>?
                            </p>
                            <p className="text-muted">Esta ação não pode ser desfeita.</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalRemoverIngrediente(null)}>
                                Cancelar
                            </Button>
                            <Button className="btn btn-danger" onClick={confirmarRemocaoIngrediente}>
                                <FiTrash2 size={16} />
                                Remover
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}

