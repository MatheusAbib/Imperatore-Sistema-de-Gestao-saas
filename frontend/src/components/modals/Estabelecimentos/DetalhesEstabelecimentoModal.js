import EquipeEstabelecimento from "./EquipeEstabelecimento";
import { SkeletonGroup } from '../../ui/Skeleton';
import { formatarDataBR } from '../../../utils/formatacao';
import React, { useEffect, useState } from 'react';
import { adminService } from '../../../services/dominios';
import '../../../assets/css/AdminPainel.css';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX, FiServer, FiEdit2, FiUser, FiMapPin, FiActivity, FiUsers, FiFileText } from 'react-icons/fi';

const planos = { gratis: 'Grátis', basico: 'Básico', profissional: 'Profissional' };
function Campos({ titulo, icone: Icon, campos }) {
    return <section className="ae-section"><h4><Icon size={17}/>{titulo}</h4><div className="ae-fields">{campos.map(([label,valor])=><div key={label}><small>{label}</small><strong>{valor || 'Não informado'}</strong></div>)}</div></section>;
}
export default function DetalhesEstabelecimentoModal({ modalDetalhes: est, setModalDetalhes, onEditar, onExcluir }) {
    const [aba, setAba] = useState('cadastro');
    const [dados, setDados] = useState(null);
    const [erro, setErro] = useState(false);
    const [rev, setRev] = useState(0);
    const id = est.id;
    useEffect(() => {
        let ativo = true;
        setDados(null); setErro(false);
        adminService.get('/admin/painel', { params: { estabelecimento: id } }).then(r => { if (ativo) setDados(r.data); }).catch(() => { if (ativo) setErro(true); });
        return () => { ativo = false; };
    }, [id, rev]);
    const fechar = () => setModalDetalhes(null);
    const operacao = dados?.operacao?.[0];
    return <Modal className="modal modal-large" onClose={fechar}>
        <ModalHeader className="modal-header"><h3>Detalhes do estabelecimento</h3><ModalClose className="modal-close" onClick={fechar}><FiX size={20}/></ModalClose></ModalHeader>
        <ModalBody className="modal-body"><div className="ae-details">
            <div className="ae-summary"><span className="ae-symbol"><FiServer size={25}/></span><div><h4>{est.nome}</h4><small>Plano {planos[est.plano] || est.plano || 'Grátis'}</small></div><span className={`ae-status ${est.status === 'ativo' ? 'ae-active' : ''}`}>{est.status || 'Não informado'}</span></div>
            <div className="ae-tabs" role="group" aria-label="Informações do estabelecimento">{[['cadastro','Cadastro',FiFileText],['operacao','Operação',FiActivity],['equipe','Equipe',FiUsers]].map(([v,n,Icon])=><button type="button" key={v} aria-pressed={aba===v} onClick={()=>setAba(v)}><Icon size={16}/>{n}</button>)}</div>
            {aba==='cadastro'?<><Campos titulo="Informações cadastrais" icone={FiFileText} campos={[[ 'Nome',est.nome],['CNPJ',est.cnpj],['Telefone',est.telefone],['Data de abertura',est.data_abertura?formatarDataBR(est.data_abertura):null]]}/><Campos titulo="Endereço" icone={FiMapPin} campos={[[ 'Endereço',est.endereco],['Número',est.numero],['CEP',est.cep],['Estado',est.estado]]}/><section className="ae-section"><h4>Proprietários</h4>{(est.proprietarios || []).length ? est.proprietarios.map((p,i)=><Campos key={i} titulo={`Proprietário ${i+1}`} icone={FiUser} campos={[['Nome',p.nome],['CPF',p.cpf?.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4')]]}/>) : <p>Nenhum proprietário cadastrado.</p>}</section><section className="ae-section"><h4>Observações</h4><p>{est.observacoes || 'Nenhuma observação registrada.'}</p></section></>:aba==='equipe'?<EquipeEstabelecimento id={id} nomeEstabelecimento={est.nome}/>:erro?<div className="ae-message"><p>Não foi possível consultar os indicadores.</p><Button className="btn btn-secondary" onClick={()=>setRev(v=>v+1)}>Tentar novamente</Button></div>:!dados?<div className="imp-sk-stack" role="status" aria-label="Carregando informações"><SkeletonGroup count={3}/>{aba === 'operacao' && <SkeletonGroup count={3}/>}</div>:operacao?<><div className="ae-metrics">{[['Produtos','produtos'],['Ingredientes','ingredientes'],['Lotes','lotes'],['Comandas abertas','abertas'],['Comandas finalizadas','fechadas'],['Pedidos em andamento','andamento']].map(([n,k])=><article key={k}><small>{n}</small><strong>{Number(operacao[k] ?? 0).toLocaleString('pt-BR')}</strong></article>)}</div><Campos titulo="Atividade" icone={FiActivity} campos={[[ 'Última atividade de comanda',operacao.ultima_atividade?new Date(operacao.ultima_atividade).toLocaleString('pt-BR'):null]]}/></>:<div className="ae-message">Nenhuma informação operacional disponível.</div>}
        </div></ModalBody>
        <ModalFooter className="modal-footer">{onExcluir && <Button className="btn btn-danger imp-detail-delete" onClick={onExcluir}>Excluir</Button>}<Button className="btn btn-primary" onClick={onEditar}><FiEdit2 size={16}/> Editar estabelecimento</Button></ModalFooter>
    </Modal>;
}
