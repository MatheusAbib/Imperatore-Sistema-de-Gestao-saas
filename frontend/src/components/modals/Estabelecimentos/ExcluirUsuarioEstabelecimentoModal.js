import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiTrash2, FiX } from 'react-icons/fi';

export default function ExcluirUsuarioEstabelecimentoModal({ confirmarExclusaoUsuario, modalConfirmacaoUsuario, setModalConfirmacaoUsuario }) {
    return (
        <Modal className="modal" onClose={() => setModalConfirmacaoUsuario(null)} >
                        <ModalHeader className="modal-header">
                            <h3>Confirmar Exclusão</h3>
                            <ModalClose className="modal-close" onClick={() => setModalConfirmacaoUsuario(null)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            
                            <p>Tem certeza que deseja excluir o usuário <strong>"{modalConfirmacaoUsuario.nome}"</strong> do estabelecimento <strong>"{modalConfirmacaoUsuario.estabelecimento}"</strong>?</p>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => setModalConfirmacaoUsuario(null)}>Cancelar</Button>
                            <Button className="btn btn-danger" onClick={confirmarExclusaoUsuario}><FiTrash2 size={16} /> Excluir</Button>
                        </ModalFooter>
                    </Modal>
    );
}

