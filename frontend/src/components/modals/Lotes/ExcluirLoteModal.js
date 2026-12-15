import React, { useState } from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader, FormField } from '../../ui';
import { FiX, FiMinusCircle, FiCheck, FiPackage } from 'react-icons/fi';
import '../../../assets/css/ExcluirLoteModal.css';

export default function ExcluirLoteModal({
    confirmarExclusao,
    loading,
    modalConfirmacao,
    setModalConfirmacao
}) {
    const [quantidade, setQuantidade] = useState('');
    const [motivo, setMotivo] = useState('');
    const [outro, setOutro] = useState('');

    const saldo = Number(modalConfirmacao.saldo);
    const descricao = motivo === 'Outros' ? outro.trim() : motivo;
    const total = quantidade !== '' && Number(quantidade) === saldo;

    const valido =
        Number.isFinite(Number(quantidade)) &&
        Number(quantidade) > 0 &&
        Number(quantidade) <= saldo &&
        descricao &&
        descricao.length <= 150;

    const fechar = () => {
        if (!loading) setModalConfirmacao(null);
    };

    const motivos = [
        'Vencimento',
        'Produto danificado',
        'Desperdício',
        'Armazenamento inadequado',
        'Entrada cadastrada incorretamente',
        'Outros'
    ];

    const formatar = valor => Number(valor).toLocaleString('pt-BR', {
        maximumFractionDigits: 4
    });

    return (
        <Modal className="modal imp-perda-modal" onClose={fechar}>
            <ModalHeader>
                <h3>Registrar saída de estoque</h3>
                <ModalClose onClick={fechar}>
                    <FiX size={20}/>
                </ModalClose>
            </ModalHeader>

            <ModalBody>
                <div className="imp-perda-conteudo">
                    <div className="imp-perda-resumo">
                        <div className="imp-perda-identificacao">
                            <div className="imp-perda-icone">
                                <FiPackage size={21}/>
                            </div>
                            <div>
                                <strong>{modalConfirmacao.nome}</strong>
                                <span>Lote: {modalConfirmacao.lote || 'Não identificado'}</span>
                            </div>
                        </div>

                        <div className="imp-perda-saldo">
                            <span>Saldo registrado</span>
                            <strong>
                                {formatar(saldo)} {modalConfirmacao.unidade}
                            </strong>
                        </div>
                    </div>

                    <FormField>
                        <label htmlFor="perda-quantidade">
                            Quantidade a retirar
                        </label>

                        <div className="imp-perda-quantidade">
                            <input
                                id="perda-quantidade"
                                type="number"
                                min="0.0001"
                                step="any"
                                max={saldo}
                                placeholder="Informe a quantidade"
                                value={quantidade}
                                disabled={loading}
                                onChange={e => setQuantidade(e.target.value)}
                            />

                            <button
                                type="button"
                                className={`imp-perda-total ${total ? 'active' : ''}`}
                                disabled={loading}
                                aria-pressed={total}
                                onClick={() => setQuantidade(total ? '' : String(saldo))}
                            >
                                {total ? <FiCheck size={16}/> : <FiMinusCircle size={16}/>}
                                Saldo total
                            </button>
                        </div>

                        {Number(quantidade) > saldo && (
                            <small className="imp-perda-erro">
                                A quantidade não pode ultrapassar o saldo do lote.
                            </small>
                        )}
                    </FormField>

                    <FormField>
                        <label htmlFor="perda-motivo">
                            Motivo da retirada
                        </label>
                        <select
                            id="perda-motivo"
                            value={motivo}
                            disabled={loading}
                            onChange={e => setMotivo(e.target.value)}
                        >
                            <option value="">Selecione o motivo</option>
                            {motivos.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </FormField>

                    {motivo === 'Outros' && (
                        <FormField>
                            <label htmlFor="perda-descricao">
                                Descreva o motivo
                            </label>
                            <textarea
                                id="perda-descricao"
                                placeholder="Informe o motivo da retirada..."
                                maxLength={150}
                                rows={3}
                                value={outro}
                                disabled={loading}
                                onChange={e => setOutro(e.target.value)}
                            />
                            <small className="imp-perda-contador">
                                {outro.length}/150
                            </small>
                        </FormField>
                    )}

                    {valido && (
                        <div className="imp-perda-previsao">
                            <span>Saldo após a retirada</span>
                            <strong>
                                {formatar(saldo - Number(quantidade))} {modalConfirmacao.unidade}
                            </strong>
                        </div>
                    )}

                    <p className="imp-perda-nota">
                        A retirada será registrada no histórico de movimentações.
                    </p>
                </div>
            </ModalBody>

            <ModalFooter>
                <Button
                    className="btn btn-secondary"
                    disabled={loading}
                    onClick={fechar}
                >
                    Cancelar
                </Button>

                <button
                    type="button"
                    className="btn btn-danger imp-perda-confirmar"
                    disabled={loading || !valido}
                    onClick={() => confirmarExclusao(Number(quantidade), descricao)}
                >
                    <FiMinusCircle size={17}/>
                    {loading ? 'Registrando...' : 'Confirmar retirada'}
                </button>
            </ModalFooter>
        </Modal>
    );
}