import { lotesService } from '../../../services/dominios';
import { diasValidade, dataEstoque } from '../../../utils/estoque';
import { ValidadeBadge } from '../../ui/Validade';
import '../../../assets/css/DetalhesCatalogo.css';
import ConsultaVinculosModal from '../Estoque/ConsultaVinculosModal';
import { formatarDecimal } from '../../../utils/formatacao';
import React, { useState, useEffect } from 'react';
import { Button, DataTable, IconButton, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiPlus, FiTrash2, FiX, FiEdit2 } from 'react-icons/fi';

export default function FichaTecnicaModal({ abaInicial = "geral", onEditar, onExcluir, fecharModalIngrediente, handleAdicionarIngrediente, handleRemoverIngrediente, ingredienteId, ingredientesDisponiveis, ingredientesProduto, modalIngrediente, quantidade, setIngredienteId, setQuantidade }) {
    const [consulta, setConsulta] = useState(null);
    const [aba, setAba] = useState(abaInicial);
    const [estoque, setEstoque] = useState({ estado: 'carregando', lotes: [] });
    const [tentativa, setTentativa] = useState(0);
    useEffect(() => {
        if (aba !== 'ficha') return;
        let ativo = true;
        const carregar = async () => {
            setEstoque({ estado: 'carregando', lotes: [] });
            try {
                const { data } = await lotesService.get('/lotes');
                if (!Array.isArray(data)) throw new Error('Estoque inválido');
                if (ativo) setEstoque({ estado: 'pronto', lotes: data });
            } catch {
                if (ativo) setEstoque({ estado: 'erro', lotes: [] });
            }
        };
        carregar();
        window.addEventListener('reloadData', carregar);
        return () => { ativo = false; window.removeEventListener('reloadData', carregar); };
    }, [aba, modalIngrediente.id, tentativa]);
    const detalhes = ingredientesProduto.map(ing => {
        const lotes = estoque.lotes.filter(l => String(l.ingrediente_id) === String(ing.id) && Number(l.quantidade) > 0);
        const validos = lotes.filter(l => { const dias = diasValidade(l.data_validade); return dias !== null && dias >= 0; });
        const saldo = validos.reduce((total, l) => total + Number(l.quantidade), 0);
        const fator = Number(ing.fator_conversao);
        const necessario = Number(ing.quantidade);
        const calculavel = Number.isFinite(fator) && fator > 0 && Number.isFinite(necessario) && necessario > 0;
        const porcoes = calculavel ? Math.floor(saldo * fator / necessario + 1e-9) : null;
        const proxima = validos.reduce((menor, l) => !menor || diasValidade(l.data_validade) < diasValidade(menor) ? l.data_validade : menor, null);
        return { ing, saldo, porcoes, proxima, vencidos: lotes.filter(l => { const dias = diasValidade(l.data_validade); return dias !== null && dias < 0; }).length, semData: lotes.filter(l => diasValidade(l.data_validade) === null).length };
    });
    const porcoes = estoque.estado === 'pronto' && detalhes.length && detalhes.every(d => d.porcoes !== null) ? Math.min(...detalhes.map(d => d.porcoes)) : null;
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
                            {estoque.estado === 'carregando' && <p role="status" className="prd-note">Consultando estoque...</p>}
                            {estoque.estado === 'erro' && <div role="alert" className="prd-estoque-aviso">Não foi possível consultar o estoque. <Button className="btn btn-secondary" onClick={() => setTentativa(n => n + 1)}>Tentar novamente</Button></div>}
                            {estoque.estado === 'pronto' && <><div className="imp-catalog-fields prd-estoque-resumo"><div><span>Disponibilidade estimada</span><strong><span className={`prd-disponibilidade ${porcoes === null ? 'indefinido' : porcoes > 0 ? 'disponivel' : 'insuficiente'}`}>{porcoes === null ? 'Não calculada' : porcoes > 0 ? 'Disponível' : 'Estoque insuficiente'}</span></strong></div><div><span>Porções possíveis</span><strong>{porcoes === null ? '—' : porcoes.toLocaleString('pt-BR')}</strong></div></div><p className="prd-note">Estimativa pelo saldo válido atual, sem descontar reservas ou pedidos pendentes. Lotes vencidos e sem data válida são excluídos.</p></>}
                            {ingredientesProduto.length > 0 ? (
                                <DataTable className="table-responsive prd-estoque-tabela">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Ingrediente</th>
                                                <th>Por preparo</th>
                                                <th>Saldo válido</th>
                                                <th>Próxima validade</th>
                                                <th>Lotes vencidos</th>
                                                <th>Custo (R$)</th>
                                                <th className="text-center">Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {detalhes.map(({ ing, saldo, porcoes, proxima, vencidos, semData }) => (
                                                <tr key={ing.id}>
                                                    <td><button type="button" className="imp-vinculo-link" onClick={() => setConsulta(ing)}>{ing.nome}</button></td>
                                                    <td>{ing.quantidade} {ing.unidade_uso || ing.unidade}</td>
                                                    <td>{estoque.estado === 'pronto' ? <div className="prd-estoque-celula"><span>{formatarDecimal(saldo)} {ing.unidade}</span>{porcoes === 0 && <small className="prd-estoque-insuficiente">Insuficiente</small>}{porcoes === null && <small>Conversão inválida</small>}</div> : '—'}</td>
                                                    <td>{estoque.estado === 'pronto' ? proxima ? <div className="prd-estoque-celula"><span>{dataEstoque(proxima)}</span><ValidadeBadge data={proxima}/></div> : <small>Sem lote válido</small> : '—'}</td>
                                                    <td>{estoque.estado === 'pronto' ? <div className="prd-estoque-celula"><span className={vencidos ? 'prd-estoque-insuficiente' : ''}>{vencidos}</span>{semData > 0 && <small>{semData} sem data válida</small>}</div> : '—'}</td>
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
