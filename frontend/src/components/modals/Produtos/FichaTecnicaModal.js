import '../../../assets/css/DetalhesCatalogo.css';
import ConsultaVinculosModal from '../Estoque/ConsultaVinculosModal';
import { formatarDecimal } from '../../../utils/formatacao';
import React, { useState } from 'react';
import { Button, DataTable, IconButton, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiPlus, FiTrash2, FiX, FiEdit2 } from 'react-icons/fi';

export default function FichaTecnicaModal({ abaInicial = "geral", onEditar, onExcluir, fecharModalIngrediente, handleAdicionarIngrediente, handleRemoverIngrediente, ingredienteId, ingredientesDisponiveis, ingredientesProduto, modalIngrediente, quantidade, setIngredienteId, setQuantidade }) {
    const [consulta, setConsulta] = useState(null);
    const [aba, setAba] = useState(abaInicial);
    const custo = ingredientesProduto.reduce((total, ing) => total + Number(ing.custo_medio) / (Number(ing.fator_conversao) || 1) * Number(ing.quantidade), 0);
    const preco = Number(modalIngrediente.preco_venda);
    return (
        <>
        <Modal className="modal modal-large imp-catalog-detail" onClose={fecharModalIngrediente} >
                        <ModalHeader className="modal-header">
                            <h3>Detalhes do produto</h3>
                            <ModalClose className="modal-close" onClick={fecharModalIngrediente}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body"><h4 className="imp-catalog-name">{modalIngrediente.nome}</h4>
                            <div className="imp-catalog-tabs" aria-label="Detalhes do produto">{[['geral','Informações gerais'],['ficha','Ficha técnica'],['custos','Custos e preços']].map(([id,label]) => <button key={id} type="button" aria-pressed={aba === id} className={aba === id ? 'active' : ''} onClick={() => setAba(id)}>{label}</button>)}</div>
                            {aba === 'geral' && <div className="imp-catalog-fields"><div><span>Produto</span><strong>{modalIngrediente.nome}</strong></div><div><span>Categoria</span><strong>{modalIngrediente.categoria || 'Sem categoria'}</strong></div><div><span>Ingredientes vinculados</span><strong>{ingredientesProduto.length}</strong></div><div><span>Preço de venda</span><strong>R$ {formatarDecimal(preco)}</strong></div></div>}
                            {aba === 'custos' && <><div className="imp-catalog-fields"><div><span>Preço de venda</span><strong>R$ {formatarDecimal(preco)}</strong></div><div><span>Custo dos ingredientes</span><strong>R$ {formatarDecimal(custo)}</strong></div><div><span>Resultado por venda</span><strong>R$ {formatarDecimal(preco-custo)}</strong></div><div><span>Margem estimada</span><strong>{preco > 0 ? formatarDecimal((preco-custo)/preco*100) + '%' : '—'}</strong></div></div><p className="prd-note">Não inclui despesas operacionais ou impostos.</p></>}
                            {aba === 'ficha' && <><p className="prd-note">Informe as quantidades na unidade de uso de cada ingrediente.</p>
                            {ingredientesProduto.length > 0 ? (
                                <DataTable className="table-responsive">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Ingrediente</th>
                                                <th>Quantidade</th>
                                                <th>Unidade</th>
                                                <th>Custo (R$)</th>
                                                <th className="text-center">Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {ingredientesProduto.map(ing => (
                                                <tr key={ing.id}>
                                                    <td><button type="button" className="imp-vinculo-link" onClick={() => setConsulta(ing)}>{ing.nome}</button></td>
                                                    <td>{ing.quantidade}</td>
                                                    <td>{ing.unidade_uso || ing.unidade}</td>
                                                    <td style={{ fontWeight: 'bold', color: 'var(--green)' }}>
                                                        R$ {formatarDecimal(((ing.custo_medio / (ing.fator_conversao || 1)) * ing.quantidade))}
                                                    </td>
                                                    <td>
                                                        <IconButton 
                                                            className="btn-icon btn-delete" 
                                                            onClick={() => handleRemoverIngrediente(ing.id)}
                                                            title="Remover"
                                                        >
                                                            <FiTrash2 size={16} />
                                                        </IconButton>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </DataTable>
                            ) : (
                                <p className="text-muted">Nenhum ingrediente adicionado</p>
                            )}

                            <div className="add-ingrediente">
                                <h4>Adicionar Ingrediente</h4>
                                <div className="add-ingrediente-form">
                                    <select 
                                        value={ingredienteId} 
                                        onChange={(e) => setIngredienteId(e.target.value)}
                                    >
                                        <option value="">Selecione um ingrediente</option>
                                        {ingredientesDisponiveis.map(ing => (
                                            <option key={ing.id} value={ing.id}>
                                                {ing.nome} (R$ {formatarDecimal((parseFloat(ing.custo_medio) / (parseFloat(ing.fator_conversao) || 1)))} / {ing.unidade_uso || ing.unidade})
                                            </option>
                                        ))}
                                    </select>
                                    <input 
                                        type="number" 
                                        step="any"
                                        min="0"
                                        aria-label="Quantidade na unidade de uso" 
                                        placeholder="Quantidade" 
                                        value={quantidade} 
                                        onChange={(e) => setQuantidade(e.target.value)} 
                                    />
                                    <Button className="btn btn-success" onClick={handleAdicionarIngrediente} disabled={!ingredienteId || !(Number(quantidade) > 0)}>
                                        <FiPlus size={16} />
                                        Adicionar
                                    </Button>
                                </div>
                                {ingredientesDisponiveis.length === 0 && (
                                    <p className="text-muted">Todos os ingredientes já foram adicionados.</p>
                                )}
                            </div>
                            </>}
                        </ModalBody>
                        <ModalFooter className="modal-footer"><Button className="btn btn-danger imp-detail-delete" onClick={onExcluir}><FiTrash2 size={16}/>Excluir</Button>
                            <Button className="btn btn-primary" onClick={onEditar}><FiEdit2 size={16}/>Editar</Button>
                        </ModalFooter>
                    </Modal>
        {consulta && <ConsultaVinculosModal ingrediente={consulta} modo="estoque" onClose={() => setConsulta(null)} />}
        </>
    );
}
