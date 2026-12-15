import React from 'react';
import { FiX } from 'react-icons/fi';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../ui';

export default function ConfirmarDesvinculoModal({
    titulo,
    children,
    processando = false,
    onClose,
    onConfirmar
}) {
    const fechar = () => {
        if (!processando) onClose();
    };

    return (
        <Modal className="modal" onClose={fechar}>
            <ModalHeader>
                <h3>{titulo}</h3>
                <ModalClose onClick={fechar}>
                    <FiX size={20}/>
                </ModalClose>
            </ModalHeader>
            <ModalBody>
                <p>{children}</p>
            </ModalBody>
            <ModalFooter>
                <Button
                    className="btn btn-secondary"
                    disabled={processando}
                    onClick={fechar}
                >
                    Cancelar
                </Button>
                <Button
                    className="btn btn-danger"
                    disabled={processando}
                    onClick={onConfirmar}
                >
                    {processando ? 'Desvinculando...' : 'Desvincular'}
                </Button>
            </ModalFooter>
        </Modal>
    );
}