import { SkeletonCard, SkeletonTable } from '../../ui/Skeleton';
import React, { useEffect, useState } from 'react';
import { FiX, FiRefreshCw, FiArrowUpRight } from 'react-icons/fi';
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
    const id = ingrediente.id;
    useEffect(() => {
        let ativo = true;
        async function carregar() {
            setEstado('carregando');
            try {
                if (modo === 'estoque') {
                    const [i, l] = await Promise.all([ingredientesService.get(`/ingredientes/${id}`), lotesService.get(`/lotes/ingrediente/${id}`)]);
                    const item = i.data;
                    if (!item) throw new Error('Ingrediente não encontrado');
                    if (ativo) { setCadastro(item); setDados(l.data); }
                } else {
                    const { data } = await ingredientesService.get(`/ingredientes/${id}/produtos`);
                    if (ativo) setDados(data);
                }
                if (ativo) setEstado('pronto');
            } catch { if (ativo) setEstado('erro'); }
        }
        carregar();
        return () => { ativo = false; };
    }, [id, modo, tentativa]);
    const saldo = dados.reduce((s, l) => s + (Number(l.quantidade) || 0), 0);
    const valido = dados.filter(l => diasValidade(l.data_validade) !== null && diasValidade(l.data_validade) >= 0).reduce((s, l) => s + (Number(l.quantidade) || 0), 0);
    return <div className="imp-vinculos">
            {estado === 'carregando' ? <div className="imp-sk-stack"><SkeletonCard kind="detail"/><SkeletonTable columns={3} rows={4}/></div> : estado === 'erro' ? <div role="alert"><p>Não foi possível concluir a consulta.</p><Button className="btn btn-secondary" onClick={() => setTentativa(n => n + 1)}><FiRefreshCw/> Tentar novamente</Button></div> : modo === 'estoque' ? <>
                <div className="imp-vinculos-grid imp-catalog-fields"><div><span>Saldo registrado</span><strong>{formatarDecimal(saldo)} {cadastro.unidade}</strong></div><div><span>Dentro da validade</span><strong>{formatarDecimal(valido)} {cadastro.unidade}</strong></div><div><span>Custo de compra</span><strong>R$ {formatarDecimal(Number(cadastro.custo_medio))} / {cadastro.unidade}</strong></div><div><span>Custo por unidade de uso</span><strong>R$ {formatarDecimal(Number(cadastro.custo_medio)/(Number(cadastro.fator_conversao)||1))} / {cadastro.unidade_uso || cadastro.unidade}</strong></div></div>
                <h4>Lotes com saldo</h4><DataTable><table><thead><tr><th>Lote</th><th>Saldo</th><th>Validade</th><th>Status</th>{onLote && <th>Ações</th>}</tr></thead><tbody>{dados.map(l => { const d = diasValidade(l.data_validade); return <tr key={l.id}><td>{l.lote || '—'}</td><td>{l.quantidade} {l.unidade || cadastro.unidade}</td><td>{dataEstoque(l.data_validade)}</td><td>{d === null ? 'Sem data' : d < 0 ? 'Vencido' : d === 0 ? 'Vence hoje' : d <= 7 ? 'Próximo do vencimento' : 'Regular'}</td>{onLote && <td><button type="button" className="btn-icon imp-detail-eye" title="Ir para lote" aria-label="Ir para lote" onClick={()=>onLote(id,l.id)}><FiArrowUpRight size={18}/></button></td>}</tr>; })}{!dados.length && <tr><td colSpan={onLote ? 5 : 4}>Nenhum lote com saldo.</td></tr>}</tbody></table></DataTable>
            </> : <><p className="imp-vinculos-note">{dados.length} produto(s) utilizam este ingrediente na ficha técnica.</p><DataTable><table><thead><tr><th>Produto</th><th>Categoria</th><th>Quantidade por preparo</th>{onProduto && <th>Ações</th>}</tr></thead><tbody>{dados.map(p => <tr key={p.id}><td>{p.nome}</td><td>{p.categoria || 'Sem categoria'}</td><td>{p.quantidade} {p.unidade}</td>{onProduto && <td><button type="button" className="btn-icon imp-detail-eye" title="Abrir ficha técnica" aria-label="Abrir ficha técnica" onClick={()=>onProduto(p.id)}><FiArrowUpRight size={18}/></button></td>}</tr>)}{!dados.length && <tr><td colSpan={onProduto ? 4 : 3}>Nenhum produto vinculado.</td></tr>}</tbody></table></DataTable></>}
    </div>;
}

export default function ConsultaVinculosModal({ ingrediente, modo, onClose }) {
    return <Modal className="modal modal-large imp-vinculos" onClose={onClose}>
        <ModalHeader><h3>{modo === 'estoque' ? 'Estoque' : 'Produtos vinculados'} — {ingrediente.nome}</h3><ModalClose onClick={onClose}><FiX size={20}/></ModalClose></ModalHeader>
        <ModalBody><ConsultaVinculos ingrediente={ingrediente} modo={modo}/></ModalBody>
        <ModalFooter><Button className="btn btn-secondary" onClick={onClose}>Voltar</Button></ModalFooter>
    </Modal>;
}
