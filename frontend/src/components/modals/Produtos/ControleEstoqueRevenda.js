import React, { useState } from 'react';
import SeletorPesquisavel from '../../ui/SeletorPesquisavel';
import { FiRefreshCw, FiLink, FiLink2, FiX } from 'react-icons/fi';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter, ModalClose } from '../../ui';
import { formatarDecimal } from '../../../utils/formatacao';
import { dataEstoque } from '../../../utils/estoque';
import { ValidadeBadge } from '../../ui/Validade';

export default function ControleEstoqueRevenda({ arquivado, onRemover, onVincular, ingredienteId, setIngredienteId, quantidade, setQuantidade, ingredientesDisponiveis, detalhes, estoque, porcoes, custo, onConsultar, onTentarNovamente }) {
    const [alterando, setAlterando] = useState(false);
    const [salvando, setSalvando] = useState(false);
        React.useEffect(() => {
        if (alterando && !ingredienteId && !quantidade) {
            setAlterando(false);
        }
    }, [alterando, ingredienteId, quantidade]);

    const pronto = estoque.estado === 'pronto';
    return <section className="revenda-painel">
        {estoque.estado === 'carregando' && <p role="status" className="prd-note">Consultando estoque...</p>}
        {estoque.estado === 'erro' && <div role="alert" className="prd-estoque-aviso">Não foi possível consultar o estoque. <Button className="btn btn-secondary" onClick={onTentarNovamente}>Tentar novamente</Button></div>}
        <div className="imp-catalog-fields prd-estoque-resumo">
            <div><span>Unidades disponíveis para venda</span><strong>{porcoes === null ? '—' : porcoes.toLocaleString('pt-BR')}</strong><span className={`prd-disponibilidade ${porcoes === null ? 'indefinido' : porcoes > 0 ? 'disponivel' : 'insuficiente'}`}>{porcoes === null ? 'Não calculada' : porcoes > 0 ? 'Disponível' : 'Estoque insuficiente'}</span></div>
            <div><span>Custo de aquisição por venda</span><strong>{custo === null ? 'Não calculado' : `R$ ${formatarDecimal(Number(custo))}`}</strong></div>
        </div>
        {detalhes.length === 0 && <p className="prd-note">Nenhum item de estoque vinculado. Vincule um item para configurar a revenda.</p>}
        {detalhes.map(({ ing, saldo, proxima, vencidos, semData }) => <div key={ing.id} className="revenda-vinculo">
            <h4 className="prd-revenda-titulo">Item de estoque vinculado</h4>
            <div className="imp-catalog-fields revenda-informacoes">
                <div><span>Item de estoque</span><strong><button type="button" className="imp-vinculo-link" onClick={() => onConsultar(ing)}>{ing.nome}</button></strong></div>
                <div><span>Quantidade por venda</span><strong>{formatarDecimal(Number(ing.quantidade))} {ing.unidade_uso || ing.unidade}</strong></div>
                <div><span>Saldo válido</span><strong>{pronto ? `${formatarDecimal(Number(saldo))} ${ing.unidade}` : '—'}</strong></div>
                <div><span>Próxima validade</span><strong>{pronto ? proxima ? dataEstoque(proxima) : 'Sem lote válido' : '—'}</strong>{pronto && proxima && <ValidadeBadge data={proxima}/>}</div>
                <div><span>Lotes vencidos com saldo</span><strong>{pronto ? vencidos : '—'}</strong>{pronto && semData > 0 && <small>{semData} sem data válida</small>}</div>
            </div>
        </div>)}
        {!arquivado && <div className="revenda-acoes">
            <div style={{display:'flex',gap:8,flexWrap:'wrap',justifyContent:'flex-end'}}>
                <Button className="btn btn-secondary" onClick={() => {setAlterando(true);setIngredienteId('');setQuantidade('1');}}>{detalhes.length ? <FiRefreshCw size={16}/> : <FiLink size={16}/>} {detalhes.length ? 'Alterar vínculo' : 'Vincular estoque'}</Button>
                {detalhes.length > 0 && <Button className="btn revenda-desvincular" onClick={() => onRemover(detalhes[0].ing.id)}><FiLink2 size={16}/>Desvincular</Button>}
            </div>
                        {alterando && (
                <Modal className="modal" onClose={() => !salvando && setAlterando(false)}>
                    <ModalHeader>
                        <h3>{detalhes.length ? 'Alterar vínculo de estoque' : 'Vincular estoque'}</h3>
                        <ModalClose onClick={() => !salvando && setAlterando(false)}>
                            <FiX size={20}/>
                        </ModalClose>
                    </ModalHeader>
                    <ModalBody>
                        <div className="prd-vinculo-form">
                            <p className="prd-note">
                                Selecione o item de estoque utilizado na revenda deste produto.
                            </p>
                            <div className="prd-vinculo-campo">
                                <label>Item de estoque</label>
                                <SeletorPesquisavel
                                    value={ingredienteId}
                                    onChange={setIngredienteId}
                                    placeholder="Selecione um item de estoque"
                                    buscaPlaceholder="Buscar item..."
                                    opcoes={ingredientesDisponiveis
                                        .filter(i => !i.arquivado_em)
                                        .map(i => ({
                                            value: i.id,
                                            label: i.nome,
                                            descricao: i.unidade_uso || i.unidade
                                        }))
                                        .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))}
                                />
                            </div>
                            <div className="prd-vinculo-campo">
                                <label htmlFor="revenda-quantidade">Quantidade por venda</label>
                                <input
                                    id="revenda-quantidade"
                                    type="number"
                                    min="0.0001"
                                    step="any"
                                    value={quantidade}
                                    onChange={e => setQuantidade(e.target.value)}
                                />
                                <small>Informe a quantidade consumida a cada venda.</small>
                            </div>
                            {detalhes.length > 0 && (
                                <p className="prd-note">
                                    O vínculo anterior será substituído. Os lotes, saldos e movimentos serão preservados.
                                </p>
                            )}
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <Button
                            className="btn btn-secondary"
                            disabled={salvando}
                            onClick={() => setAlterando(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            className="btn btn-success"
                            disabled={salvando || !ingredienteId || !(Number(quantidade) > 0)}
                            onClick={async () => {
                                setSalvando(true);
                                try {
                                    await onVincular();
                                } finally {
                                    setSalvando(false);
                                }
                            }}
                        >
                            <FiLink size={16}/>
                            {salvando ? 'Vinculando...' : 'Salvar vínculo'}
                        </Button>
                    </ModalFooter>
                </Modal>
            )}
        </div>}
        <p className="prd-note">Disponibilidade estimada pelo saldo dos lotes válidos, sem descontar reservas ou pedidos pendentes.</p>
    </section>;
}
