import '../../../assets/css/DetalhesCatalogo.css';
import '../../../assets/css/DetalhesRegistros.css';
import React, { useState } from 'react';
import { FiX, FiEdit2, FiTrash2, FiArchive, FiRotateCcw } from 'react-icons/fi';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter, ModalClose } from '../../ui';
import { ConsultaVinculos } from '../Estoque/ConsultaVinculosModal';
import { formatarDecimal } from '../../../utils/formatacao';

export default function DetalhesIngredienteModal({
    ingrediente,
    onRepor,
    onLote,
    onProduto,
    onClose,
    onEditar,
    onExcluir,
    onRestaurar,
    onExcluirDefinitivamente
}) {
    const [aba, setAba] = useState('geral');
    const arquivado = Boolean(ingrediente.arquivado_em);
    const fator = Number(ingrediente.fator_conversao) || 1;
    const custo = Number(ingrediente.custo_medio) || 0;

    const campos = [
        ['Situação', arquivado ? 'Arquivado' : 'Ativo'],
        ['Categoria', ingrediente.categoria || '—'],
        ['Estoque mínimo', ingrediente.estoque_minimo == null ? 'Não definido' : `${ingrediente.estoque_minimo} ${ingrediente.unidade}`],
        ['Armazenamento', ingrediente.armazenamento || '—'],
        ['Unidade de compra', ingrediente.unidade],
        ['Unidade de uso', ingrediente.unidade_uso || ingrediente.unidade],
        ['Fator de conversão', formatarDecimal(fator)],
        ['Custo de compra', `R$ ${formatarDecimal(custo)}`],
        ['Custo por unidade de uso', `R$ ${formatarDecimal(custo / fator)}`]
    ];

    const abas = [
        ['geral', 'Informações gerais'],
        ['estoque', 'Estoque e lotes'],
        ['produtos', 'Produtos vinculados']
    ];

    return (
        <Modal className="modal modal-large imp-catalog-detail" onClose={onClose}>
            <ModalHeader>
                <h3>Detalhes do insumo</h3>
                <ModalClose onClick={onClose}><FiX size={20}/></ModalClose>
            </ModalHeader>

            <ModalBody>
                <h4 className="imp-catalog-name">{ingrediente.nome}</h4>

                {arquivado && (
                    <div className="imp-insumo-aviso">
                        <FiArchive size={20}/>
                        <div>
                            <strong>Insumo arquivado</strong>
                            <p>O histórico permanece disponível. Restaure o insumo para voltar a utilizá-lo.</p>
                        </div>
                    </div>
                )}

                <div className="imp-catalog-tabs" aria-label="Detalhes do insumo">
                    {abas.map(([id, label]) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={aba === id}
                            className={aba === id ? 'active' : ''}
                            onClick={() => setAba(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {aba === 'geral' ? (
                    <div className="imp-catalog-fields">
                        {campos.map(([label, value]) => (
                            <div key={label}>
                                <small>{label}</small>
                                <strong>{value}</strong>
                            </div>
                        ))}
                    </div>
                ) : (
                    <ConsultaVinculos
                        key={aba}
                        ingrediente={ingrediente}
                        modo={aba}
                        onLote={onLote}
                        onProduto={onProduto}
                    />
                )}
            </ModalBody>

            <ModalFooter>
                {arquivado ? (
                    <>
                        <Button className="btn btn-danger" onClick={onExcluirDefinitivamente}>
                            <FiTrash2 size={16}/> Excluir definitivamente
                        </Button>
                        <Button className="btn btn-primary" onClick={onRestaurar}>
                            <FiRotateCcw size={16}/> Restaurar
                        </Button>
                    </>
                ) : (
                    <>
                        {onRepor && (
                            <Button className="btn btn-secondary" onClick={onRepor}>
                                Repor estoque
                            </Button>
                        )}
                        <Button className="btn btn-secondary" onClick={onExcluir}>
                            <FiArchive size={16}/> Arquivar
                        </Button>
                        <Button className="btn btn-primary" onClick={onEditar}>
                            <FiEdit2 size={16}/> Editar
                        </Button>
                    </>
                )}
            </ModalFooter>
        </Modal>
    );
}