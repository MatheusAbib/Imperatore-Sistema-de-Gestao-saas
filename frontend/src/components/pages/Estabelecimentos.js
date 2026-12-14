import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import '../../assets/css/AdminPainel.css';
import { formatarCPF, formatarTelefone, formatarCNPJ, formatarCEP } from '../../utils/mascaras';
import { PERFIS } from '../../constants/perfis';
import { adminService } from '../../services/dominios';
import FormularioEstabelecimentoModal from '../modals/Estabelecimentos/FormularioEstabelecimentoModal';
import ExcluirEstabelecimentoModal from '../modals/Estabelecimentos/ExcluirEstabelecimentoModal';
import DetalhesEstabelecimentoModal from '../modals/Estabelecimentos/DetalhesEstabelecimentoModal';
import UsuariosEstabelecimentoModal from '../modals/Estabelecimentos/UsuariosEstabelecimentoModal';
import ExcluirUsuarioEstabelecimentoModal from '../modals/Estabelecimentos/ExcluirUsuarioEstabelecimentoModal';
import { Badge, Button, Card, DataTable, IconButton, PageHeader, SearchBox } from '../ui';
import React, { useState, useEffect, useMemo } from 'react';
import { FiEye, FiPlus, FiServer, FiSearch, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

function Estabelecimentos() {
    const [estabelecimentos, setEstabelecimentos] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalEdicao, setModalEdicao] = useState(false);
    const [nome, setNome] = useState('');
    const [cnpj, setCnpj] = useState('');
    const [plano, setPlano] = useState('gratis');
    const [endereco, setEndereco] = useState('');
    const [numero, setNumero] = useState('');
    const [telefone, setTelefone] = useState('');
    const [cpfDono, setCpfDono] = useState('');
    const [nomeDono, setNomeDono] = useState('');
    const [dataAbertura, setDataAbertura] = useState('');
    const [observacoes, setObservacoes] = useState('');
    const [cep, setCep] = useState('');
    const [estado, setEstado] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [modalConfirmacao, setModalConfirmacao] = useState(null);
    const [busca, setBusca] = useState('');
    const [planoFiltro, setPlanoFiltro] = useState('');
    const [situacaoFiltro, setSituacaoFiltro] = useState('');
    const [modalUsuarios, setModalUsuarios] = useState(null);
    const [mostrarFormUsuario, setMostrarFormUsuario] = useState(false);
    const [nomeUsuario, setNomeUsuario] = useState('');
    const [emailUsuario, setEmailUsuario] = useState('');
    const [senhaUsuario, setSenhaUsuario] = useState('');
    const [perfilUsuario, setPerfilUsuario] = useState('atendente');
    const [editandoUsuarioId, setEditandoUsuarioId] = useState(null);
    const [modalConfirmacaoUsuario, setModalConfirmacaoUsuario] = useState(null);
    const [alterarSenha, setAlterarSenha] = useState(false);
    const [modalDetalhes, setModalDetalhes] = useState(null);

    const estados = [
        'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 
        'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 
        'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
    ];

    const perfis = PERFIS;

useEffect(() => {
    carregarEstabelecimentos();

    const handleReload = () => {
        carregarEstabelecimentos();
    };

    window.addEventListener('reloadData', handleReload);
    return () => window.removeEventListener('reloadData', handleReload);
}, []);

    const carregarEstabelecimentos = async () => {
        setLoading(true);
        try {
            const response = await adminService.get('/admin/estabelecimentos');
            setEstabelecimentos(response.data);
        } catch (error) {
            console.error('Erro ao carregar estabelecimentos', error);
            toast.error('Erro ao carregar estabelecimentos');
        } finally {
            setLoading(false);
        }
    };

    const carregarUsuarios = async (estabelecimentoId) => {
        try {
            const response = await adminService.get(`/admin/estabelecimentos/${estabelecimentoId}/usuarios`);
            setUsuarios(response.data);
        } catch (error) {
            console.error('Erro ao carregar usuarios', error);
            toast.error('Erro ao carregar usuários');
        }
    };

    const abrirModal = (estabelecimento = null) => {
        if (estabelecimento) {
            setEditandoId(estabelecimento.id);
            setNome(estabelecimento.nome || '');
            setCnpj(estabelecimento.cnpj || '');
            setPlano(estabelecimento.plano || 'gratis');
            setEndereco(estabelecimento.endereco || '');
            setNumero(estabelecimento.numero || '');
            setTelefone(estabelecimento.telefone || '');
            setCpfDono(estabelecimento.cpf_dono || '');
            setNomeDono(estabelecimento.nome_dono || '');
            setDataAbertura(estabelecimento.data_abertura ? estabelecimento.data_abertura.split('T')[0] : '');
            setObservacoes(estabelecimento.observacoes || '');
            setCep(estabelecimento.cep || '');
            setEstado(estabelecimento.estado || '');
        } else {
            setEditandoId(null);
            setNome('');
            setCnpj('');
            setPlano('gratis');
            setEndereco('');
            setNumero('');
            setTelefone('');
            setCpfDono('');
            setNomeDono('');
            setDataAbertura('');
            setObservacoes('');
            setCep('');
            setEstado('');
        }
        setModalEdicao(true);
    };

    const fecharModal = () => {
        setModalEdicao(false);
        setEditandoId(null);
        setNome('');
        setCnpj('');
        setPlano('gratis');
        setEndereco('');
        setNumero('');
        setTelefone('');
        setCpfDono('');
        setNomeDono('');
        setDataAbertura('');
        setObservacoes('');
        setCep('');
        setEstado('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nome?.trim()) {
            toast.warning('Preencha o nome do estabelecimento');
            return;
        }

        setLoading(true);
        try {
            const dados = {
                nome: nome.trim(),
                cnpj: cnpj || null,
                plano,
                endereco: endereco || null,
                numero: numero || null,
                telefone: telefone || null,
                cpf_dono: cpfDono || null,
                nome_dono: nomeDono || null,
                data_abertura: dataAbertura || null,
                observacoes: observacoes || null,
                cep: cep || null,
                estado: estado || null
            };

            if (editandoId) {
                await adminService.put(`/admin/estabelecimentos/${editandoId}`, dados);
                setModalDetalhes(anterior => anterior?.id === editandoId ? { ...anterior, ...dados } : anterior);
                toast.success('Estabelecimento atualizado com sucesso');
            } else {
                await adminService.post('/admin/estabelecimentos', dados);
                toast.success('Estabelecimento criado com sucesso');
            }
            fecharModal();
            carregarEstabelecimentos();
        } catch (error) {
            console.error('Erro ao salvar', error);
            toast.error('Erro ao salvar estabelecimento');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const est = estabelecimentos.find(e => e.id === id);
        setModalConfirmacao({ id, nome: est?.nome, cnpj: est?.cnpj || 'Sem CNPJ' });
    };

    const confirmarExclusao = async () => {
        if (!modalConfirmacao) return;
        try {
            await adminService.delete(`/admin/estabelecimentos/${modalConfirmacao.id}`);
            carregarEstabelecimentos();
            setModalDetalhes(null);
            toast.success('Estabelecimento excluído com sucesso');
        } catch (error) {
            console.error('Erro ao deletar', error);
            toast.error('Erro ao excluir estabelecimento');
        } finally {
            setModalConfirmacao(null);
        }
    };

    



    const abrirModalUsuarios = async (estabelecimento) => {
        setModalUsuarios(estabelecimento);
        await carregarUsuarios(estabelecimento.id);
        setMostrarFormUsuario(false);
        setNomeUsuario('');
        setEmailUsuario('');
        setSenhaUsuario('');
        setPerfilUsuario('atendente');
        setEditandoUsuarioId(null);
        setAlterarSenha(false);
    };

    const handleLimparBusca = () => {
        setBusca('');
    };

    const handleSubmitUsuario = async (e) => {
        e.preventDefault();

        if (!nomeUsuario || !emailUsuario) {
            toast.warning('Preencha nome e email');
            return;
        }

        if (!editandoUsuarioId && !senhaUsuario) {
            toast.warning('Preencha a senha');
            return;
        }

        if (editandoUsuarioId && alterarSenha && !senhaUsuario) {
            toast.warning('Digite a nova senha');
            return;
        }

        setLoading(true);
        try {
            if (editandoUsuarioId) {
                const dados = {
                    nome: nomeUsuario,
                    email: emailUsuario,
                    perfil: perfilUsuario
                };
                if (alterarSenha && senhaUsuario) {
                    dados.senha = senhaUsuario;
                }
                await adminService.put(`/admin/usuarios/${editandoUsuarioId}`, dados);
                toast.success('Usuário atualizado com sucesso');
            } else {
                await adminService.post('/admin/usuarios', {
                    nome: nomeUsuario,
                    email: emailUsuario,
                    senha: senhaUsuario,
                    perfil: perfilUsuario,
                    estabelecimento_id: modalUsuarios.id
                });
                toast.success('Usuário criado com sucesso');
            }
            setNomeUsuario('');
            setEmailUsuario('');
            setSenhaUsuario('');
            setPerfilUsuario('atendente');
            setEditandoUsuarioId(null);
            setMostrarFormUsuario(false);
            setAlterarSenha(false);
            await carregarUsuarios(modalUsuarios.id);
        } catch (error) {
            console.error('Erro ao salvar usuario', error);
            toast.error('Erro ao salvar usuário');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUsuario = async (id) => {
        const user = usuarios.find(u => u.id === id);
        setModalConfirmacaoUsuario({ id, nome: user?.nome, estabelecimento: modalUsuarios?.nome });
    };

    const confirmarExclusaoUsuario = async () => {
        if (!modalConfirmacaoUsuario) return;
        try {
            await adminService.delete(`/admin/usuarios/${modalConfirmacaoUsuario.id}`);
            toast.success('Usuário excluído com sucesso');
            await carregarUsuarios(modalUsuarios.id);
        } catch (error) {
            console.error('Erro ao deletar usuario', error);
            toast.error('Erro ao excluir usuário');
        } finally {
            setModalConfirmacaoUsuario(null);
        }
    };

    const estabelecimentosFiltrados = useMemo(() => {
        return estabelecimentos.filter(e => {
            if ((planoFiltro && e.plano !== planoFiltro) || (situacaoFiltro && e.status !== situacaoFiltro)) return false;
            const buscaLower = busca.toLowerCase();
            const cnpjSemFormatacao = e.cnpj ? e.cnpj.replace(/[^\d]/g, '') : '';
            const buscaSemFormatacao = busca.replace(/[^\d]/g, '');
            
            return e.nome.toLowerCase().includes(buscaLower) ||
                   (e.cnpj && e.cnpj.toLowerCase().includes(buscaLower)) ||
                   (buscaSemFormatacao && cnpjSemFormatacao && cnpjSemFormatacao.includes(buscaSemFormatacao));
        });
    }, [estabelecimentos, busca, planoFiltro, situacaoFiltro]);

    const getPerfilCor = (perfil) => {
        if (perfil === 'dono') return '#28a745';
        if (perfil === 'gerente') return '#007bff';
        if (perfil === 'cozinha') return '#fd7e14';
        return '#6c757d';
    };



    return (
        <>

            <PageHeader className="page-header">
                <div>
                    <h1>Estabelecimentos</h1>
                    <p className="text-muted">Gerencie todos os estabelecimentos do sistema</p>
                </div>
                <Button className="btn btn-primary" onClick={() => abrirModal()}>
                    <FiPlus size={18} style={{ marginRight: 6 }} />
                    Novo Estabelecimento
                </Button>
            </PageHeader>

           <Card className="card">
    {loading ? (
        <div className="skeleton-container">
            <SkeletonFilters/>
            <SkeletonTable/>
        </div>
    ) : (
        <>
            <SearchBox className="search-box">
                <FiSearch size={20} className="search-icon" />
                <input
                    type="text"
                    placeholder="Buscar estabelecimento..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
                {busca && (
                    <button className="search-clear" onClick={handleLimparBusca} title="Limpar busca">
                        <FiX size={18} />
                    </button>
                )}
            </SearchBox><div className="ap-filtros" style={{marginBottom:12}}><label>Plano<select value={planoFiltro} onChange={e=>setPlanoFiltro(e.target.value)}><option value="">Todos</option>{[...new Set(estabelecimentos.map(e=>e.plano).filter(Boolean))].sort().map(v=><option key={v}>{v}</option>)}</select></label><label>Status<select value={situacaoFiltro} onChange={e=>setSituacaoFiltro(e.target.value)}><option value="">Todos</option>{[...new Set(estabelecimentos.map(e=>e.status).filter(Boolean))].sort().map(v=><option key={v}>{v}</option>)}</select></label><button className="btn btn-secondary" onClick={()=>{setBusca('');setPlanoFiltro('');setSituacaoFiltro('');}}>Limpar filtros</button></div>
            <DataTable className="table-responsive">
                <table>
                        <thead>
                            <tr>
                                <th>Estabelecimento</th>
                                <th>CNPJ</th>
                                <th>Plano</th>
                                <th>Status</th>
                                <th className="text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {estabelecimentosFiltrados.map((est) => (
                                <tr key={est.id} className="imp-detail-row" onClick={() => setModalDetalhes(est)}>
                                    <td>
                                        <div className="produto-info">
                                            <span className="produto-icon"><FiServer size={18} /></span>
                                            {est.nome}
                                        </div>
                                    </td>
                                    <td>{est.cnpj || '-'}</td>
                                    <td><Badge className="badge">{est.plano || 'gratis'}</Badge></td>
                                    <td><Badge className="badge" style={{ backgroundColor: est.status === 'ativo' ? '#6b8c4a' : '#b85a4a', color: 'white' }}>{est.status || 'ativo'}</Badge></td>
                                    <td>
                                        <div className="acoes"><IconButton className="btn-icon imp-detail-eye" title="Ver detalhes" onClick={event => { event.stopPropagation(); setModalDetalhes(est); }}><FiEye size={18}/></IconButton></div>
                                    </td>
                                </tr>
                            ))}
                            {estabelecimentosFiltrados.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">
                                        <FiServer size={32} />
                                        <p>Nenhum estabelecimento cadastrado</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                 </table>
            </DataTable>
        </>
    )}
</Card>

            {modalDetalhes && (
                <DetalhesEstabelecimentoModal modalDetalhes={modalDetalhes} setModalDetalhes={setModalDetalhes} onEditar={() => abrirModal(modalDetalhes)} onExcluir={()=>handleDelete(modalDetalhes.id)} onUsuarios={()=>abrirModalUsuarios(modalDetalhes)} />
            )}
            {modalEdicao && (
                <FormularioEstabelecimentoModal cep={cep} cnpj={cnpj} cpfDono={cpfDono} dataAbertura={dataAbertura} editandoId={editandoId} endereco={endereco} estado={estado} estados={estados} fecharModal={fecharModal} formatarCEP={formatarCEP} formatarCNPJ={formatarCNPJ} formatarCPF={formatarCPF} formatarTelefone={formatarTelefone} handleSubmit={handleSubmit} loading={loading} nome={nome} nomeDono={nomeDono} numero={numero} observacoes={observacoes} plano={plano} setCep={setCep} setCnpj={setCnpj} setCpfDono={setCpfDono} setDataAbertura={setDataAbertura} setEndereco={setEndereco} setEstado={setEstado} setNome={setNome} setNomeDono={setNomeDono} setNumero={setNumero} setObservacoes={setObservacoes} setPlano={setPlano} setTelefone={setTelefone} telefone={telefone} />
            )}

            

            

            {modalUsuarios && (
                <UsuariosEstabelecimentoModal alterarSenha={alterarSenha} editandoUsuarioId={editandoUsuarioId} emailUsuario={emailUsuario} getPerfilCor={getPerfilCor} handleDeleteUsuario={handleDeleteUsuario} handleSubmitUsuario={handleSubmitUsuario} loading={loading} modalUsuarios={modalUsuarios} mostrarFormUsuario={mostrarFormUsuario} nomeUsuario={nomeUsuario} perfilUsuario={perfilUsuario} perfis={perfis} senhaUsuario={senhaUsuario} setAlterarSenha={setAlterarSenha} setEditandoUsuarioId={setEditandoUsuarioId} setEmailUsuario={setEmailUsuario} setModalUsuarios={setModalUsuarios} setMostrarFormUsuario={setMostrarFormUsuario} setNomeUsuario={setNomeUsuario} setPerfilUsuario={setPerfilUsuario} setSenhaUsuario={setSenhaUsuario} usuarios={usuarios} />
            )}

            {modalConfirmacaoUsuario && (
                <ExcluirUsuarioEstabelecimentoModal confirmarExclusaoUsuario={confirmarExclusaoUsuario} modalConfirmacaoUsuario={modalConfirmacaoUsuario} setModalConfirmacaoUsuario={setModalConfirmacaoUsuario} />
            )}
        {modalConfirmacao && (
                <ExcluirEstabelecimentoModal confirmarExclusao={confirmarExclusao} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
</>
    );
}

export default Estabelecimentos;
