import { calcularCustoFicha, calcularCustoInsumo } from '../../../utils/custosProduto';
import SeletorPesquisavel from '../../ui/SeletorPesquisavel';
import PrecoSugerido from '../../ui/PrecoSugerido';
import ControleEstoqueRevenda from './ControleEstoqueRevenda';
import ConfiguracaoProduto from './ConfiguracaoProduto';
import { lotesService } from '../../../services/dominios';
import { diasValidade, dataEstoque } from '../../../utils/estoque';
import { ValidadeBadge } from '../../ui/Validade';
import '../../../assets/css/DetalhesCatalogo.css';
import ConsultaVinculosModal from '../Estoque/ConsultaVinculosModal';
import { formatarDecimal } from '../../../utils/formatacao';
import React, { useState, useEffect } from 'react';
import { Button, DataTable, IconButton, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiLink, FiLink2, FiTrash2, FiX, FiEdit2, FiArchive, FiRefreshCw } from 'react-icons/fi';

export default function FichaTecnicaModal({ abaInicial = "geral", onEditar, onExcluir, onRestaurar, onExcluirDefinitivamente, fecharModalIngrediente, handleAdicionarIngrediente, handleRemoverIngrediente, ingredienteId, ingredientesDisponiveis, ingredientesProduto, modalIngrediente, quantidade, setIngredienteId, setQuantidade }) {
    const revenda = modalIngrediente.tipo_produto === "revenda";
    const manual = modalIngrediente.tipo_produto === 'sem_estoque';
    const [consulta, setConsulta] = useState(null);
    const [modalAdicionar, setModalAdicionar] = useState(false);
    const [salvandoVinculo, setSalvandoVinculo] = useState(false);

    useEffect(() => {
        if (!ingredienteId && !quantidade) {
            setModalAdicionar(false);
        }
    }, [ingredienteId, quantidade]);
    const [aba, setAba] = useState(manual && abaInicial === 'ficha' ? 'geral' : abaInicial);
    const [estoque, setEstoque] = useState({ estado: 'carregando', lotes: [] });
    const [tentativa, setTentativa] = useState(0);
    useEffect(() => {

        if (manual) return;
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
    }, [aba, modalIngrediente.id, tentativa, manual]);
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
    const custo = manual ? (modalIngrediente.custo_manual == null || modalIngrediente.custo_manual === '' ? null : Number(modalIngrediente.custo_manual)) : calcularCustoFicha(ingredientesProduto);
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
                            <div className="imp-catalog-tabs" aria-label="Detalhes do produto">{[['geral','Informações gerais'],['ficha',revenda ? 'Controle de estoque' : 'Ficha técnica'],['custos','Custos e preços']].filter(([id]) => !manual || id !== 'ficha').map(([id,label]) => <button key={id} type="button" aria-pressed={aba === id} className={aba === id ? 'active' : ''} onClick={() => setAba(id)}>{label}</button>)}</div>
                            {aba === 'geral' && <ConfiguracaoProduto produto={modalIngrediente} preco={preco} ingredientes={ingredientesProduto} estoque={estoque} porcoes={porcoes} onEditar={onEditar} onConsultar={()=>setAba('ficha')}/>}
                            {aba === 'geral' && <div className="imp-catalog-fields"><div><span>Produto</span><strong>{modalIngrediente.nome}</strong></div><div><span>Venda</span><strong>{Number(modalIngrediente.disponivel_venda ?? 1)===1?"Disponível":"Indisponível"}</strong></div><div><span>Código interno</span><strong>{modalIngrediente.codigo_interno || "—"}</strong></div><div><span>Descrição</span><strong>{modalIngrediente.descricao || "—"}</strong></div><div><span>Categoria</span><strong>{modalIngrediente.categoria || 'Sem categoria'}</strong></div><div><span>Modalidade</span><strong>{manual ? 'Sem controle de estoque' : revenda ? 'Revenda' : 'Preparado'}</strong></div><div><span>Preço de venda</span><strong>R$ {formatarDecimal(preco)}</strong></div></div>}
                            {aba === 'custos' && <><PrecoSugerido custo={custo} tipoProduto={modalIngrediente.tipo_produto}/><div className="imp-catalog-fields"><div><span>Preço de venda</span><strong>R$ {formatarDecimal(preco)}</strong></div><div><span>{manual ? 'Custo manual por venda' : revenda ? 'Custo de aquisição por venda' : 'Custo total dos insumos'}</span><strong>{custo === null ? "Não calculado" : `R$ ${formatarDecimal(custo)}`}</strong></div><div><span>Lucro bruto por venda</span><strong>{custo === null ? "—" : `R$ ${formatarDecimal(preco-custo)}`}</strong></div><div><span>Margem estimada</span><strong>{custo !== null && preco > 0 ? formatarDecimal((preco-custo)/preco*100) + '%' : '—'}</strong></div></div><p className="prd-note">Não inclui despesas operacionais ou impostos.</p></>}
                            {revenda && aba === 'ficha' && <ControleEstoqueRevenda arquivado={Boolean(modalIngrediente.arquivado_em)} onRemover={handleRemoverIngrediente} onVincular={handleAdicionarIngrediente} ingredienteId={ingredienteId} setIngredienteId={setIngredienteId} quantidade={quantidade} setQuantidade={setQuantidade} ingredientesDisponiveis={ingredientesDisponiveis} detalhes={detalhes} estoque={estoque} porcoes={porcoes} custo={custo} onConsultar={setConsulta} onTentarNovamente={() => setTentativa(n => n + 1)}/>}
                            {!manual && !revenda && aba === 'ficha' && <><p className="prd-note">Informe as quantidades na unidade de uso de cada ingrediente.</p>
                            {estoque.estado === 'carregando' && <p role="status" className="prd-note">Consultando estoque...</p>}
                            {estoque.estado === 'erro' && <div role="alert" className="prd-estoque-aviso">Não foi possível consultar o estoque. <Button className="btn btn-secondary" onClick={() => setTentativa(n => n + 1)}>Tentar novamente</Button></div>}
                            {estoque.estado === 'pronto' && <><div className="imp-catalog-fields prd-estoque-resumo"><div><span>Disponibilidade estimada</span><strong><span className={`prd-disponibilidade ${porcoes === null ? 'indefinido' : porcoes > 0 ? 'disponivel' : 'insuficiente'}`}>{porcoes === null ? 'Não calculada' : porcoes > 0 ? 'Disponível' : 'Estoque insuficiente'}</span></strong></div><div><span>Porções possíveis</span><strong>{porcoes === null ? '—' : porcoes.toLocaleString('pt-BR')}</strong></div></div><p className="prd-note">Estimativa pelo saldo válido atual, sem descontar reservas ou pedidos pendentes. Lotes vencidos e sem data válida são excluídos.</p></>}
                            <div className="imp-vinculos-section-heading">
    <div>
        <h4>Insumos vinculados</h4>
        <p>Gerencie os insumos utilizados no preparo deste produto.</p>
    </div>
    {!modalIngrediente.arquivado_em && (
        <Button className="btn btn-primary" onClick={() => {
            setIngredienteId('');
            setQuantidade('');
            setModalAdicionar(true);
        }}>
            <FiLink size={16}/> Adicionar insumo
        </Button>
    )}
</div>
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
                                                <th>Custo por preparo</th>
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
                                                        {calcularCustoInsumo(ing) === null ? "—" : `R$ ${formatarDecimal(calcularCustoInsumo(ing))}`}
                                                    </td>
                                                    <td>
                                                        <IconButton 
                                                            className="btn-icon btn-delete" 
                                                            disabled={Boolean(modalIngrediente.arquivado_em) || modalIngrediente.tipo_produto === "revenda"} onClick={() => handleRemoverIngrediente(ing.id)}
                                                            title="Desvincular insumo"
                                                        >
                                                            <FiLink2 size={16}/>
                                                        </IconButton>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr className="prd-ficha-total">
                                                <td colSpan={5}>
                                                    <strong>Custo total por produto</strong>
                                                    <small>Soma dos insumos utilizados</small>
                                                </td>
                                                <td>
                                                    <strong>{custo === null ? 'Não calculado' : `R$ ${formatarDecimal(custo)}`}</strong>
                                                </td>
                                                <td></td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </DataTable>
                            ) : (
                                <p className="text-muted">Nenhum insumo adicionado</p>
                            )}

                            
                            </>}
                        </ModalBody>
                        <ModalFooter className="modal-footer imp-produto-rodape">
                            {modalIngrediente.arquivado_em ? (
                                <>
                                    <Button className="btn btn-danger" onClick={onExcluirDefinitivamente}>
                                        <FiTrash2 size={16}/>Excluir definitivamente
                                    </Button>
                                    <Button className="btn btn-primary" onClick={onRestaurar}>
                                        <FiRefreshCw size={16}/>Restaurar produto
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button className="btn btn-secondary" onClick={onExcluir}>
                                        <FiArchive size={16}/>Arquivar
                                    </Button>
                                    <Button className="btn btn-primary" onClick={onEditar}>
                                        <FiEdit2 size={16}/>Editar
                                    </Button>
                                </>
                            )}
                        </ModalFooter>
                    </Modal>
        {modalAdicionar && (
    <Modal className="modal" onClose={() => !salvandoVinculo && setModalAdicionar(false)}>
        <ModalHeader>
            <h3>Adicionar insumo</h3>
            <ModalClose onClick={() => !salvandoVinculo && setModalAdicionar(false)}>
                <FiX size={20}/>
            </ModalClose>
        </ModalHeader>
        <ModalBody>
            <div className="prd-vinculo-form">
                <p className="prd-note">
                    Selecione um insumo para vincular à ficha técnica de <strong>{modalIngrediente.nome}</strong>.
                </p>
                <div className="prd-vinculo-campo">
                    <label>Insumo</label>
                    <SeletorPesquisavel
    value={ingredienteId}
    onChange={setIngredienteId}
    placeholder="Selecione um insumo"
    buscaPlaceholder="Buscar insumo..."
    disabled={Boolean(modalIngrediente.arquivado_em)}
    opcoes={ingredientesDisponiveis
        .filter(ing => !ing.arquivado_em)
        .map(ing => ({
            value: ing.id,
            label: ing.nome,
            descricao: `R$ ${formatarDecimal(parseFloat(ing.custo_medio) / (parseFloat(ing.fator_conversao) || 1))} / ${ing.unidade_uso || ing.unidade}`
        }))
        .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
    }
/>
                </div>
                <div className="prd-vinculo-campo">
                    <label htmlFor="prd-quantidade-vinculo">Quantidade por preparo</label>
                    <input
                        id="prd-quantidade-vinculo"
                        type="number"
                        min="0"
                        step="any"
                        placeholder="Informe a quantidade"
                        value={quantidade}
                        onChange={e => setQuantidade(e.target.value)}
                    />
                    <small>Informe a quantidade na unidade de uso do insumo.</small>
                </div>
            </div>
        </ModalBody>
        <ModalFooter>
            <Button className="btn btn-secondary" disabled={salvandoVinculo} onClick={() => setModalAdicionar(false)}>
                Cancelar
            </Button>
            <Button className="btn btn-success"
                disabled={salvandoVinculo || !ingredienteId || !(Number(quantidade) > 0)}
                onClick={async () => {
                    setSalvandoVinculo(true);
                    try {
                        await handleAdicionarIngrediente();
                    } finally {
                        setSalvandoVinculo(false);
                    }
                }}>
                <FiLink size={16}/> {salvandoVinculo ? 'Vinculando...' : 'Adicionar insumo'}
            </Button>
        </ModalFooter>
    </Modal>
)}
{consulta && <ConsultaVinculosModal ingrediente={consulta} modo="estoque" onClose={() => setConsulta(null)} />}
        </>
    );
}
