import '../../assets/css/DetalhesCatalogo.css';
import '../../assets/css/DetalhesRegistros.css';
import { formatarTelefone } from '../../utils/mascaras';
import { formatarDocumento, validarDocumento } from '../../utils/documentos';
import React, { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiEdit2, FiEye, FiArchive, FiRefreshCw, FiX, FiSearch, FiTruck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { fornecedoresService as api } from '../../services/dominios';
import { Card, DataTable, Modal, ModalHeader, ModalBody, ModalClose, ModalFooter, Button, IconButton, SearchBox, Pagination, FormField } from '../ui';
import '../../assets/css/Produtos.css';
import '../../assets/css/Fornecedores.css';
import ModalForm from '../ui/ModalForm';
const vazio={nome:'',documento:'',telefone:'',email:'',observacoes:''};
const normal=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const moeda=v=>v==null?'—':Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export default function Fornecedores({ buscaInicial }){
 const [lista,setLista]=useState([]),[busca,setBusca]=useState(''),[situacao,setSituacao]=useState('ativos'),[pagina,setPagina]=useState(1),[form,setForm]=useState(null),[detalheSelecionado,setDetalhe]=useState(null),[historico,setHistorico]=useState(null),[ocupado,setOcupado]=useState(false),[erro,setErro]=useState(false),[carregando,setCarregando]=useState(true),[confirmacao,setConfirmacao]=useState(null);
 const [abaDetalhe,setAbaDetalhe]=useState('geral');
 const detalhe = detalheSelecionado
    ? lista.find(f => String(f.id) === String(detalheSelecionado.id)) || detalheSelecionado
    : null;
 const carregar=useCallback(async()=>{setErro(false);setCarregando(true);try{setLista((await api.get('/fornecedores')).data);}catch{setErro(true);}finally{setCarregando(false);}},[]);
 useEffect(()=>{carregar();},[carregar]);
 const filtrados=lista.filter(f=>(situacao==='todos'||(situacao==='arquivados')===Boolean(f.arquivado_em))&&normal([f.nome,f.documento,f.telefone,f.email].join(' ')).includes(normal(busca)));
 const total=Math.max(1,Math.ceil(filtrados.length/10)), atual=Math.min(pagina,total);
 const falha=e=>toast.error(e.response?.data?.mensagem||'Não foi possível concluir a operação');
 const salvar=async e=>{e.preventDefault();if(!validarDocumento(form.documento)){toast.error('Informe um CPF ou CNPJ valido');return;}setOcupado(true);try{if(form.id)await api.put('/fornecedores/'+form.id,form);else await api.post('/fornecedores',form);setForm(null);await carregar();toast.success('Fornecedor salvo');}catch(e){falha(e);}finally{setOcupado(false);}};
 const mudar=async()=>{setOcupado(true);try{await api.patch('/fornecedores/'+confirmacao.id+'/'+(confirmacao.arquivado_em?'restaurar':'arquivar'));setConfirmacao(null);await carregar();toast.success('Situação atualizada');}catch(e){falha(e);}finally{setOcupado(false);}};
 const buscaAberta = React.useRef(false);
 const consultar=async f=>{setAbaDetalhe('geral');setDetalhe(f);setHistorico(null);try{setHistorico((await api.get('/fornecedores/'+f.id+'/historico')).data);}catch{setHistorico(false);}};
 React.useEffect(() => { if (buscaInicial == null || buscaAberta.current || !lista.length) return; const item = lista.find(f => String(f.id) === String(buscaInicial)); if (item) { buscaAberta.current = true; setBusca(""); setSituacao("todos"); consultar(item); } }, [lista, buscaInicial]);
 return <><div className="est-toolbar"><div><h2>Fornecedores cadastrados</h2><p>Contatos e histórico de recebimentos por fornecedor.</p></div><Button className="btn btn-primary" onClick={()=>setForm({...vazio})}><FiPlus/> Novo fornecedor</Button></div><Card className="card forn-card"><div className="prd-filters"><SearchBox className="search-box"><FiSearch size={20} className="search-icon"/><input aria-label="Buscar fornecedores" placeholder="Buscar nome, documento ou contato" value={busca} onChange={e=>{setBusca(e.target.value);setPagina(1);}}/>{busca&&<button className="search-clear" onClick={()=>{setBusca('');setPagina(1);}} title="Limpar busca"><FiX size={18}/></button>}</SearchBox><select aria-label="Situação" value={situacao} onChange={e=>{setSituacao(e.target.value);setPagina(1);}}><option value="ativos">Ativos</option><option value="arquivados">Arquivados</option><option value="todos">Todos</option></select><span>{filtrados.length} de {lista.length} fornecedores</span></div>
 {carregando?<p>Carregando fornecedores...</p>:erro?<button className="btn btn-secondary" onClick={carregar}>Tentar novamente</button>:<><DataTable className="table-responsive"><table><thead><tr><th>Nome</th><th>Documento</th><th>Contato</th><th>Situação</th><th>Ações</th></tr></thead><tbody>{filtrados.slice((atual-1)*10,atual*10).map(f=><tr key={f.id} className={`imp-detail-row ${f.arquivado_em?"imp-insumo-arquivado":""}`} onClick={()=>consultar(f)}><td><div className="produto-info"><span className="produto-icon"><FiTruck size={18}/></span><span className="imp-insumo-nome">{f.nome}</span></div></td><td>{formatarDocumento(f.documento)||'—'}</td><td>{formatarTelefone(String(f.telefone||''))||f.email||'—'}</td><td><span className={f.arquivado_em?"imp-arquivado":"forn-ativo"}>{f.arquivado_em?'Arquivado':'Ativo'}</span></td><td><div className="acoes" onClick={e=>e.stopPropagation()}><IconButton className="btn-icon imp-detail-eye" title="Consultar" aria-label="Consultar" onClick={()=>consultar(f)}><FiEye size={18}/></IconButton></div></td></tr>)}{!filtrados.length&&<tr><td colSpan={5}>Nenhum fornecedor encontrado.</td></tr>}</tbody></table></DataTable><Pagination><Button className="btn btn-secondary" disabled={atual===1} onClick={()=>setPagina(atual-1)}>Anterior</Button><span>{atual} / {total}</span><Button className="btn btn-secondary" disabled={atual===total} onClick={()=>setPagina(atual+1)}>Próxima</Button></Pagination></>}</Card>
 {detalhe && (
    <Modal className="modal modal-large imp-catalog-detail" onClose={() => setDetalhe(null)}>
        <ModalHeader>
            <h3>Detalhes do fornecedor</h3>
            <ModalClose onClick={() => setDetalhe(null)}>
                <FiX size={20}/>
            </ModalClose>
        </ModalHeader>

        <ModalBody>
            <h4 className="imp-catalog-name">{detalhe.nome}</h4>

            {detalhe.arquivado_em && (
                <div className="imp-insumo-aviso">
                    <FiArchive size={20}/>
                    <div>
                        <strong>Fornecedor arquivado</strong>
                        <p>O histórico permanece disponível. Restaure o fornecedor para voltar a utilizá-lo.</p>
                    </div>
                </div>
            )}

            <div className="imp-catalog-tabs" aria-label="Detalhes do fornecedor">
                {[
                    ['geral', 'Informações gerais'],
                    ['historico', 'Histórico de recebimentos']
                ].map(([id, label]) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={abaDetalhe === id}
                        className={abaDetalhe === id ? 'active' : ''}
                        onClick={() => setAbaDetalhe(id)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {abaDetalhe === 'geral' && (
                <div className="imp-catalog-fields">
                    {[
                        ['Nome', detalhe.nome],
                        ['Situação', detalhe.arquivado_em ? 'Arquivado' : 'Ativo'],
                        ['CPF/CNPJ', formatarDocumento(detalhe.documento) || 'Não informado'],
                        ['Telefone', formatarTelefone(String(detalhe.telefone || '')) || 'Não informado'],
                        ['E-mail', detalhe.email || 'Não informado'],
                        ['Observações', detalhe.observacoes || 'Nenhuma observação']
                    ].map(([label, value]) => (
                        <div key={label}>
                            <small>{label}</small>
                            <strong>{value}</strong>
                        </div>
                    ))}
                </div>
            )}

            {abaDetalhe === 'historico' && (
                <div className="forn-historico">
                    {historico === null ? (
                        <p className="prd-note" role="status">
                            Consultando recebimentos...
                        </p>
                    ) : historico === false ? (
                        <div className="prd-estoque-aviso" role="alert">
                            Não foi possível consultar o histórico.
                            <Button
                                className="btn btn-secondary"
                                onClick={async () => {
                                    setHistorico(null);
                                    try {
                                        const { data } = await api.get('/fornecedores/' + detalhe.id + '/historico');
                                        setHistorico(data);
                                    } catch {
                                        setHistorico(false);
                                    }
                                }}
                            >
                                <FiRefreshCw size={16}/> Tentar novamente
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="imp-catalog-fields">
                                <div>
                                    <small>Recebimentos registrados</small>
                                    <strong>{historico.length}</strong>
                                </div>
                                <div>
                                    <small>Insumos fornecidos</small>
                                    <strong>{new Set(historico.map(l => l.ingrediente_nome)).size}</strong>
                                </div>
                            </div>

                            {historico.length === 0 ? (
                                <div className="forn-historico-vazio">
                                    <FiTruck size={30}/>
                                    <strong>Nenhum recebimento registrado</strong>
                                    <p>Os lotes vinculados a este fornecedor serão apresentados aqui.</p>
                                </div>
                            ) : (
                                <DataTable className="table-responsive">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Insumo</th>
                                                <th>Lote</th>
                                                <th>Recebimento</th>
                                                <th>Quantidade</th>
                                                <th>Custo unitário</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {historico.map(l => {
                                                const data = String(l.data_recebimento || l.data_compra || '').slice(0, 10);

                                                return (
                                                    <tr key={l.id}>
                                                        <td>{l.ingrediente_nome}</td>
                                                        <td>{l.lote || '—'}</td>
                                                        <td>{data ? data.split('-').reverse().join('/') : '—'}</td>
                                                        <td>{l.quantidade_recebida ?? '—'} {l.unidade}</td>
                                                        <td>{moeda(l.custo_unitario)}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </DataTable>
                            )}
                        </>
                    )}
                </div>
            )}
        </ModalBody>

        <ModalFooter>
            {detalhe.arquivado_em ? (
                <Button
                    className="btn btn-primary"
                    onClick={() => {
                        setConfirmacao(detalhe);
                    }}
                >
                    <FiRefreshCw size={16}/> Restaurar
                </Button>
            ) : (
                <>
                    <Button
                        className="btn btn-secondary"
                        onClick={() => {
                            setConfirmacao(detalhe);
                        }}
                    >
                        <FiArchive size={16}/> Arquivar
                    </Button>

                    <Button
                        className="btn btn-primary"
                        onClick={() => {
                            setForm({
                                ...detalhe,
                                documento: formatarDocumento(detalhe.documento),
                                telefone: formatarTelefone(String(detalhe.telefone || ''))
                            });
                        }}
                    >
                        <FiEdit2 size={16}/> Editar
                    </Button>
                </>
            )}
        </ModalFooter>
    </Modal>
)}
 {form&&<Modal className="modal" onClose={()=>!ocupado&&setForm(null)}><ModalHeader><h3>{form.id?'Editar fornecedor':'Cadastrar fornecedor'}</h3><ModalClose onClick={()=>!ocupado&&setForm(null)}><FiX size={20}/></ModalClose></ModalHeader><ModalBody><ModalForm onSubmit={salvar}>{[['nome','Nome',150,'Ex: Distribuidora Central'],['documento','CPF/CNPJ',30,'Ex: 00.000.000/0001-00'],['telefone','Telefone',30,'Ex: (11) 99999-9999'],['email','E-mail',150,'Ex: contato@empresa.com.br'],['observacoes','Observações',500,'Ex: Entregas às segundas-feiras']].map(([k,label,max,placeholder])=><FormField className="form-group" key={k}><label htmlFor={'forn-'+k}>{label}{k!=='nome'?' (opcional)':''}</label>{k==='observacoes'?<textarea id={'forn-'+k} placeholder={placeholder} maxLength={k==='documento'?18:k==='telefone'?15:max} value={form[k]||''} onChange={e=>setForm({...form,[k]:k==='documento'?formatarDocumento(e.target.value):k==='telefone'?formatarTelefone(e.target.value.replace(/\D/g,'').slice(0,11)):e.target.value})}/>:<input inputMode={k==='documento'?'numeric':undefined} aria-invalid={k==='documento'&&!validarDocumento(form.documento)} className={k==='documento'&&!validarDocumento(form.documento)?'forn-documento-invalido':undefined} id={'forn-'+k} placeholder={placeholder} required={k==='nome'} type={k==='email'?'email':k==='telefone'?'tel':'text'} maxLength={k==='documento'?18:k==='telefone'?15:max} value={form[k]||''} onChange={e=>setForm({...form,[k]:k==='documento'?formatarDocumento(e.target.value):k==='telefone'?formatarTelefone(e.target.value.replace(/\D/g,'').slice(0,11)):e.target.value})}/>}{k==='documento'&&!validarDocumento(form.documento)&&<small className="forn-documento-erro">Informe um CPF ou CNPJ válido.</small>}</FormField>)}<div className="imp-form-actions"><Button type="button" className="btn btn-secondary" disabled={ocupado} onClick={()=>setForm(null)}>Cancelar</Button><Button type="submit" className="btn btn-success" disabled={ocupado||!form.nome.trim()||!validarDocumento(form.documento)}>{ocupado?'Salvando...':form.id?'Atualizar':'Cadastrar'}</Button></div></ModalForm></ModalBody></Modal>}
 {confirmacao&&<Modal className="modal" onClose={()=>!ocupado&&setConfirmacao(null)}><ModalHeader><h3>{confirmacao.arquivado_em?'Restaurar':'Arquivar'} fornecedor</h3><ModalClose onClick={()=>!ocupado&&setConfirmacao(null)}><FiX size={20}/></ModalClose></ModalHeader><ModalBody><p>Confirma a alteração de situação de {confirmacao.nome}? Os lotes vinculados serão preservados.</p></ModalBody><ModalFooter><Button className="btn btn-secondary" disabled={ocupado} onClick={()=>setConfirmacao(null)}>Cancelar</Button><Button className="btn btn-primary" disabled={ocupado} onClick={mudar}>{ocupado?'Processando...':confirmacao.arquivado_em?'Restaurar':'Arquivar'}</Button></ModalFooter></Modal>}
 
 </>;
}
