import ConfirmarDesvinculoModal from '../ConfirmarDesvinculoModal';
import { ValidadeBadge } from '../../ui/Validade';
import { SkeletonCard, SkeletonTable } from '../../ui/Skeleton';
import React, { useEffect, useState } from 'react';
import { FiX, FiRefreshCw, FiLink, FiLink2, FiExternalLink } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Button, DataTable, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { ingredientesService, lotesService } from '../../../services/dominios';
import { formatarDecimal } from '../../../utils/formatacao';
import { dataEstoque, diasValidade } from '../../../utils/estoque';
import '../../../assets/css/Vinculos.css';

export function ConsultaVinculos({ ingrediente, modo, onLote, onProduto }) {
    const [estado, setEstado] = useState('carregando');
    const [dados, setDados] = useState([]);
    const [cadastro, setCadastro] = useState(ingrediente);
    const [tentativa, setTentativa] = useState(0);
    const [modalVinculo, setModalVinculo] = useState(false);
    const [lotesDisponiveis, setLotesDisponiveis] = useState([]);
    const [lotesEstado, setLotesEstado] = useState('ocioso');
    const [loteSelecionado, setLoteSelecionado] = useState('');
    const [desvinculo, setDesvinculo] = useState(null);
    const [loteAberto, setLoteAberto] = useState(null);
    const [processando, setProcessando] = useState(false);
    const id = ingrediente.id;


    useEffect(() => {
        let ativo = true;
        async function executar() {
            setEstado('carregando');
            try {
                if (modo === 'estoque') {
                    const [i, l] = await Promise.all([
                        ingredientesService.get(`/ingredientes/${id}`),
                        lotesService.get(`/lotes/ingrediente/${id}`)
                    ]);
                    if (!i.data) throw new Error('Insumo não encontrado');
                    if (ativo) {
                        setCadastro(i.data);
                        setDados(Array.isArray(l.data) ? l.data : []);
                    }
                } else {
                    const { data } = await ingredientesService.get(`/ingredientes/${id}/produtos`);
                    if (ativo) setDados(Array.isArray(data) ? data : []);
                }
                if (ativo) setEstado('pronto');
            } catch {
                if (ativo) setEstado('erro');
            }
        }
        executar();
        return () => { ativo = false; };
    }, [id, modo, tentativa]);

    const abrirVinculo = async () => {
        setModalVinculo(true);
        setLotesEstado('carregando');
        setLoteSelecionado('');
        try {
            const { data } = await lotesService.get('/lotes/disponiveis-vinculo');
            setLotesDisponiveis(Array.isArray(data) ? data : []);
            setLotesEstado('pronto');
        } catch (error) {
            setLotesEstado('erro');
            toast.error(error.response?.data?.mensagem || 'Não foi possível carregar os lotes disponíveis');
        }
    };

    const confirmarVinculo = async () => {
        if (!loteSelecionado || processando) return;
        setProcessando(true);
        try {
            await lotesService.post(`/lotes/${loteSelecionado}/vincular`, { ingrediente_id: id });
            toast.success('Lote vinculado ao insumo');
            setModalVinculo(false);
            setTentativa(n => n + 1);
            window.dispatchEvent(new Event('reloadData'));
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Não foi possível vincular o lote');
        } finally {
            setProcessando(false);
        }
    };

    const confirmarDesvinculo = async lote => {
        if (!lote || processando) return;
        setProcessando(true);
        try {
            await lotesService.post(`/lotes/${lote.id}/desvincular`);
            toast.success('Lote desvinculado. Saldo e histórico preservados.');
            setDesvinculo(null);
            setTentativa(n => n + 1);
            window.dispatchEvent(new Event('reloadData'));
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Não foi possível desvincular o lote');
        } finally {
            setProcessando(false);
        }
    };

    const saldo = dados.reduce((s, l) => s + (Number(l.quantidade) || 0), 0);
    const valido = dados.filter(l => diasValidade(l.data_validade) !== null && diasValidade(l.data_validade) >= 0)
        .reduce((s, l) => s + (Number(l.quantidade) || 0), 0);

    return (
        <div className="imp-vinculos">
            {desvinculo && (
                <ConfirmarDesvinculoModal
                    titulo="Desvincular lote"
                    processando={processando}
                    onClose={() => setDesvinculo(null)}
                    onConfirmar={() => confirmarDesvinculo(desvinculo)}
                >
                    Desvincular o lote <strong>{desvinculo.lote || `#${desvinculo.id}`}</strong> de <strong>{cadastro.nome}</strong>? O saldo e o histórico serão preservados.
                </ConfirmarDesvinculoModal>
            )}
            {loteAberto && <Modal className="modal" onClose={() => setLoteAberto(null)}><ModalHeader><h3>Detalhes do lote</h3><ModalClose onClick={() => setLoteAberto(null)}><FiX size={20}/></ModalClose></ModalHeader><ModalBody><div className="imp-catalog-fields">{[['Lote', loteAberto.lote || `#${loteAberto.id}`], ['Insumo', cadastro.nome], ['Saldo', `${formatarDecimal(Number(loteAberto.quantidade))} ${cadastro.unidade}`], ['Validade', dataEstoque(loteAberto.data_validade)], ['Compra', dataEstoque(loteAberto.data_compra)], ['Fornecedor', loteAberto.fornecedor_nome || loteAberto.fornecedor || '—']].map(([label, valor]) => <div key={label}><span>{label}</span><strong>{valor}</strong></div>)}</div></ModalBody><ModalFooter><Button className="btn btn-secondary" onClick={() => setLoteAberto(null)}>Voltar</Button></ModalFooter></Modal>}
            {estado === 'carregando' ? (
                <div className="imp-sk-stack"><SkeletonCard kind="detail"/><SkeletonTable columns={4} rows={4}/></div>
            ) : estado === 'erro' ? (
                <div role="alert">
                    <p>Não foi possível concluir a consulta.</p>
                    <Button className="btn btn-secondary" onClick={() => setTentativa(n => n + 1)}><FiRefreshCw/> Tentar novamente</Button>
                </div>
            ) : modo === 'estoque' ? (
                <>
                    <div className="imp-vinculos-grid imp-catalog-fields">
                        <div><span>Saldo registrado</span><strong>{formatarDecimal(saldo)} {cadastro.unidade}</strong></div>
                        <div><span>Dentro da validade</span><strong>{formatarDecimal(valido)} {cadastro.unidade}</strong></div>
                        <div><span>Custo de compra</span><strong>R$ {formatarDecimal(Number(cadastro.custo_medio))} / {cadastro.unidade}</strong></div>
                        <div><span>Custo por unidade de uso</span><strong>R$ {formatarDecimal(Number(cadastro.custo_medio)/(Number(cadastro.fator_conversao)||1))} / {cadastro.unidade_uso || cadastro.unidade}</strong></div>
                    </div>
                    <div className="imp-vinculos-section-heading">
                        <div>
                            <h4>Lotes vinculados</h4>
                            <p>Gerencie quais lotes compõem o estoque deste insumo.</p>
                        </div>
                        {!cadastro.arquivado_em && (
                            <Button className="btn btn-primary" onClick={abrirVinculo}><FiLink size={16}/> Vincular lote</Button>
                        )}
                    </div>
                    <DataTable>
                        <table>
                            <thead>
                                <tr><th>Lote</th><th>Saldo</th><th>Validade</th><th>Status</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {dados.map(l => (
                                    <tr key={l.id}>
                                        <td>
                                            <button type="button" className="imp-lote-nome-link" onClick={() => onLote ? onLote(id, l.id) : setLoteAberto(l)}>
                                                {l.lote || `Lote #${l.id}`} <FiExternalLink size={13}/>
                                            </button>
                                        </td>
                                        <td>{formatarDecimal(Number(l.quantidade))} {cadastro.unidade}</td>
                                        <td>{dataEstoque(l.data_validade)}</td>
                                        <td><ValidadeBadge data={l.data_validade}/></td>
                                        <td>
                                            {!cadastro.arquivado_em && (
                                                <button
                                                    type="button"
                                                    className="btn-icon imp-lote-unlink"
                                                    title="Desvincular lote"
                                                    aria-label={`Desvincular lote ${l.lote || l.id}`}
                                                    disabled={processando}
                                                    onClick={() => setDesvinculo(l)}
                                                >
                                                    <FiLink2 size={16}/>
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {!dados.length && <tr><td colSpan={5}>Nenhum lote vinculado a este insumo.</td></tr>}
                            </tbody>
                        </table>
                    </DataTable>
                    {modalVinculo && (
                        <Modal className="modal modal-large imp-vinculo-lote-modal" onClose={() => !processando && setModalVinculo(false)}>
                            <ModalHeader>
                                <h3>Vincular lote ao insumo</h3>
                                <ModalClose onClick={() => !processando && setModalVinculo(false)}><FiX size={20}/></ModalClose>
                            </ModalHeader>
                            <ModalBody>
                                <p className="imp-vinculo-lote-intro">Selecione um lote existente e disponível para associá-lo a <strong>{cadastro.nome}</strong>. O saldo, a validade e o histórico serão mantidos.</p>
                                {lotesEstado === 'carregando' ? <div className="imp-sk-stack"><SkeletonTable columns={3} rows={3}/></div>
                                    : lotesEstado === 'erro' ? <p role="alert">Não foi possível carregar os lotes. Feche e tente novamente.</p>
                                    : lotesDisponiveis.length ? (
                                        <div className="imp-vinculo-lote-opcoes">
                                            {lotesDisponiveis.map(l => (
                                                <label key={l.id} className={String(loteSelecionado) === String(l.id) ? 'selected' : ''}>
                                                    <input type="radio" name="lote-vinculo" value={l.id} checked={String(loteSelecionado) === String(l.id)} onChange={() => setLoteSelecionado(String(l.id))}/>
                                                    <span className="imp-vinculo-lote-opcao-conteudo">
                                                        <strong>{l.lote || `Lote #${l.id}`}</strong>
                                                        <small>{l.ingrediente_nome ? `Vinculado a ${l.ingrediente_nome}` : 'Sem insumo vinculado'} · {formatarDecimal(Number(l.quantidade))} {l.unidade || ''} · Validade: {dataEstoque(l.data_validade)}</small>
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    ) : <div className="imp-vinculo-lote-vazio">Não há lotes disponíveis para vincular. Cadastre um novo lote ou desvincule um lote de outro insumo.</div>}
                            </ModalBody>
                            <ModalFooter>
                                <Button className="btn btn-secondary" onClick={() => setModalVinculo(false)} disabled={processando}>Cancelar</Button>
                                <Button className="btn btn-success" onClick={confirmarVinculo} disabled={!loteSelecionado || processando || lotesEstado !== 'pronto'}>{processando ? 'Vinculando...' : 'Vincular lote'}</Button>
                            </ModalFooter>
                        </Modal>
                    )}
                </>
            ) : (
                <>
                    <div className="imp-produtos-vinculados-heading">
    <div className="imp-produtos-vinculados-icon">
        <FiLink size={19}/>
    </div>
    <div className="imp-produtos-vinculados-texto">
        <h4>Produtos vinculados</h4>
        <p>Produtos que utilizam este insumo na ficha técnica.</p>
    </div>
    <span className="imp-produtos-vinculados-contador">
        {dados.length} {dados.length === 1 ? 'produto' : 'produtos'}
    </span>
</div>
                    <DataTable>
                        <table>
                            <thead><tr><th>Produto</th><th>Categoria</th><th>Quantidade por preparo</th>{onProduto && <th>Ações</th>}</tr></thead>
                            <tbody>
                                {dados.map(p => <tr key={p.id}><td>{p.nome}</td><td>{p.categoria || 'Sem categoria'}</td><td>{p.quantidade} {p.unidade}</td>{onProduto && <td><button type="button" className="btn-icon imp-detail-eye" title="Abrir ficha técnica" aria-label="Abrir ficha técnica" onClick={() => onProduto(p.id)}><FiExternalLink size={18}/></button></td>}</tr>)}
                                {!dados.length && <tr><td colSpan={onProduto ? 4 : 3}>Nenhum produto vinculado.</td></tr>}
                            </tbody>
                        </table>
                    </DataTable>
                </>
            )}
        </div>
    );
}

export default function ConsultaVinculosModal({ ingrediente, modo, onClose }) {
    return (
        <Modal className="modal modal-large imp-vinculos" onClose={onClose}>
            <ModalHeader><h3>{modo === 'estoque' ? 'Estoque' : 'Produtos vinculados'} — {ingrediente.nome}</h3><ModalClose onClick={onClose}><FiX size={20}/></ModalClose></ModalHeader>
            <ModalBody><ConsultaVinculos ingrediente={ingrediente} modo={modo}/></ModalBody>
            <ModalFooter><Button className="btn btn-secondary" onClick={onClose}>Voltar</Button></ModalFooter>
        </Modal>
    );
}
