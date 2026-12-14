import React, { useState } from 'react';
import { FiUser, FiPackage, FiBox, FiClipboard, FiShoppingBag, FiSettings, FiBell, FiFileText, FiEye } from 'react-icons/fi';
import { DataTable, IconButton } from '../ui';
import DetalhesAtividadeModal from '../modals/Logs/DetalhesAtividadeModal';
export const perfis = { admin: 'Administrador', dono: 'Proprietário', gerente: 'Gerente', atendente: 'Atendente', cozinha: 'Cozinha' };
export const modulos = [{valor:'Auth',label:'Autenticação',icon:FiUser},{valor:'Produtos',label:'Produtos',icon:FiPackage},{valor:'Ingredientes',label:'Ingredientes',icon:FiBox},{valor:'Lotes',label:'Lotes',icon:FiBox},{valor:'Comandas',label:'Comandas',icon:FiClipboard},{valor:'Pedidos',label:'Pedidos',icon:FiShoppingBag},{valor:'Admin',label:'Administração',icon:FiSettings},{valor:'Notificacoes',label:'Notificações',icon:FiBell}];
export default function TabelaAtividades({ logs, mostrarEstabelecimento = false }) {
    const [selecionado, setSelecionado] = useState(null);
    return <><DataTable className="table-responsive ativ-table"><table><thead><tr><th>Data e hora</th><th>Usuário</th>{mostrarEstabelecimento && <th>Estabelecimento</th>}<th>Módulo</th><th>Ação</th><th>Detalhes</th></tr></thead><tbody>
        {logs.map(log => {
            const data = new Date(log.created_at);
            const modulo = modulos.find(m => m.valor === log.modulo);
            const Icon = modulo?.icon || FiFileText;
            return <tr key={log.id} className="ativ-row-clickable" onClick={() => setSelecionado(log)}><td><span className="ativ-main">{data.toLocaleDateString('pt-BR')}</span><small>{data.toLocaleTimeString('pt-BR')}</small></td><td><span className="ativ-main">{log.usuario_nome || '—'}</span><small>{perfis[log.perfil] || log.perfil || '—'}</small></td>{mostrarEstabelecimento && <td>{log.estabelecimento_nome || '—'}</td>}<td><span className="ativ-module"><Icon size={16}/>{modulo?.label || log.modulo}</span></td><td><span className="ativ-action">{log.acao}</span></td><td><IconButton className="btn-icon ativ-eye" title="Ver detalhes da atividade" onClick={(event) => { event.stopPropagation(); setSelecionado(log); }}><FiEye size={18}/></IconButton></td></tr>;
        })}
        {!logs.length && <tr><td colSpan={mostrarEstabelecimento ? 6 : 5}><div className="ativ-empty"><FiFileText size={26}/>Nenhuma atividade encontrada</div></td></tr>}
    </tbody></table></DataTable>{selecionado && <DetalhesAtividadeModal log={selecionado} perfil={perfis[selecionado.perfil] || selecionado.perfil} modulo={modulos.find(m => m.valor === selecionado.modulo)?.label || selecionado.modulo} onClose={() => setSelecionado(null)}/>}</>;
}

