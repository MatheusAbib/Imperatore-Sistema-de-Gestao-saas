import React, { useState } from 'react';
import { FiAlertTriangle, FiTrash2 } from 'react-icons/fi';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';

export default function ExclusaoDefinitivaModal({ produto, onClose, onConfirmar }) {
    const [confirmacao, setConfirmacao] = useState(false);
    const [carregando, setCarregando] = useState(false);

    const excluir = async () => {
        if (!confirmacao || carregando) return;

        setCarregando(true);

        try {
            await onConfirmar(produto);
        } finally {
            setCarregando(false);
        }
    };

    return (
        <Modal className="modal-content imp-exclusao-definitiva" onClose={carregando ? undefined : onClose}>
            <ModalHeader className="modal-header">
                <h3>Excluir definitivamente</h3>
                <ModalClose onClick={carregando ? undefined : onClose}/>
            </ModalHeader>
            <ModalBody className="modal-body">
                <div className="imp-exclusao-aviso">
                    <FiAlertTriangle size={24}/>
                    <div>
                        <strong>Esta ação é irreversível</strong>
                        <p>O produto será removido permanentemente do catálogo.</p>
                    </div>
                </div>
                <div className="imp-exclusao-produto">
                    <small>Produto selecionado</small>
                    <strong>{produto.nome}</strong>
                </div>
                <p className="imp-exclusao-texto">
                    A ficha técnica será removida, mas os insumos e lotes serão preservados.
                    Produtos com histórico de pedidos ou preços não podem ser excluídos.
                </p>
                <label className="imp-exclusao-confirmacao">
                    <input type="checkbox" checked={confirmacao} disabled={carregando} onChange={e => setConfirmacao(e.target.checked)}/>
                    <span>Entendo que não será possível restaurar este produto.</span>
                </label>
            </ModalBody>
            <ModalFooter className="modal-footer">
                <Button className="btn btn-secondary" disabled={carregando} onClick={onClose}>Cancelar</Button>
                <Button className="btn btn-danger" disabled={!confirmacao || carregando} onClick={excluir}>
                    <FiTrash2 size={16}/>
                    {carregando ? 'Excluindo...' : 'Excluir definitivamente'}
                </Button>
            </ModalFooter>
        </Modal>
    );
}