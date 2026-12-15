import React, { useState } from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiArchive, FiRotateCcw, FiTrash2, FiX } from 'react-icons/fi';

export default function ExcluirIngredienteModal({
    confirmarExclusao,
    modalConfirmacao,
    setModalConfirmacao,
    processando
}) {
    const [confirmado, setConfirmado] = useState(false);
    const { nome, acao } = modalConfirmacao;

    const configuracoes = {
        arquivar: {
            titulo: 'Arquivar insumo',
            descricao: 'O insumo deixará de aparecer entre os ativos, mas seu histórico será preservado.',
            complemento: 'Insumos com saldo em estoque ou vinculados a produtos ativos não podem ser arquivados.',
            botao: 'Arquivar',
            Icone: FiArchive
        },
        restaurar: {
            titulo: 'Restaurar insumo',
            descricao: 'O insumo voltará a ficar disponível para utilização no estoque.',
            botao: 'Restaurar',
            Icone: FiRotateCcw
        },
        excluir: {
            titulo: 'Excluir definitivamente',
            descricao: 'O registro será removido permanentemente. Esta ação não pode ser desfeita.',
            complemento: 'A exclusão somente será permitida se o insumo não possuir histórico ou vínculos.',
            botao: 'Excluir definitivamente',
            Icone: FiTrash2
        }
    };

    const config = configuracoes[acao];
    const Icone = config.Icone;
    const fechar = () => {
        if (!processando) setModalConfirmacao(null);
    };

    return (
        <Modal className="modal" onClose={fechar}>
            <ModalHeader>
                <h3>{config.titulo}</h3>
                <ModalClose onClick={fechar}><FiX size={20}/></ModalClose>
            </ModalHeader>

            <ModalBody>
                <p>Deseja {config.botao.toLowerCase()} o insumo <strong>{nome}</strong>?</p>
                <p>{config.descricao}</p>
                {config.complemento && <p className="text-muted">{config.complemento}</p>}

                {acao === 'excluir' && (
                    <label className="imp-insumo-confirmacao">
                        <input
                            type="checkbox"
                            checked={confirmado}
                            onChange={e => setConfirmado(e.target.checked)}
                            disabled={processando}
                        />
                        <span>Confirmo que desejo excluir permanentemente este insumo.</span>
                    </label>
                )}
            </ModalBody>

            <ModalFooter>
                <Button className="btn btn-secondary" onClick={fechar} disabled={processando}>
                    Cancelar
                </Button>
                <Button
                    className={`btn ${acao === 'excluir' ? 'btn-danger' : 'btn-primary'}`}
                    disabled={processando || (acao === 'excluir' && !confirmado)}
                    onClick={confirmarExclusao}
                >
                    <Icone size={16}/>
                    {processando ? 'Processando...' : config.botao}
                </Button>
            </ModalFooter>
        </Modal>
    );
}