import CriarAdministradorModal from '../modals/UsuariosAdmin/CriarAdministradorModal';
import { FiUserPlus } from 'react-icons/fi';
import { correspondeBusca } from '../../utils/busca';
import DetalhesRegistroModal from '../modals/DetalhesRegistroModal';
import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import '../../assets/css/AdminPainel.css';
import { PERFIS } from '../../constants/perfis';
import { adminService } from '../../services/dominios';
import EditarUsuarioAdminModal from '../modals/UsuariosAdmin/EditarUsuarioAdminModal';
import ExcluirUsuarioAdminModal from '../modals/UsuariosAdmin/ExcluirUsuarioAdminModal';
import { Card, DataTable, IconButton, PageHeader, SearchBox } from '../ui';
import React, { useState, useEffect } from 'react';
import { FiEye, FiUsers, FiUser, FiSearch, FiServer, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

function UsuariosAdmin() {
    const [modalCriacao, setModalCriacao] = useState(false);
    const [selecionado, setSelecionado] = useState(null);
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(false);
    const [busca, setBusca] = useState('');
    const [perfilFiltro, setPerfilFiltro] = useState('');
    const [estFiltro, setEstFiltro] = useState('');
    const [modalEdicao, setModalEdicao] = useState(null);
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [perfil, setPerfil] = useState('atendente');
    const [alterarSenha, setAlterarSenha] = useState(false);
    const [senha, setSenha] = useState('');
    const [modalConfirmacao, setModalConfirmacao] = useState(null);

    const perfis = PERFIS;

    useEffect(() => {
        carregarUsuarios();
    }, []);

    const carregarUsuarios = async () => {
        setLoading(true);
        try {
            const response = await adminService.get('/admin/usuarios/todos');
            setUsuarios(response.data);
        } catch (error) {
            console.error('Erro ao carregar usuarios', error);
            toast.error('Erro ao carregar usuários');
        } finally {
            setLoading(false);
        }
    };

    const handleEditar = (user) => {
        setModalEdicao(user);
        setNome(user.nome);
        setEmail(user.email);
        setPerfil(user.perfil);
        setAlterarSenha(false);
        setSenha('');
    };

    const handleSubmitEdicao = async (e) => {
        e.preventDefault();
        if (!nome || !email) {
            toast.warning('Preencha nome e email');
            return;
        }

        setLoading(true);
        try {
            const dados = { nome, email, perfil };
            if (alterarSenha && senha) {
                dados.senha = senha;
            }
            await adminService.put(`/admin/usuarios/${modalEdicao.id}`, dados);
            setSelecionado(v=>v && v.id === modalEdicao.id ? {...v,nome:dados.nome,email:dados.email,perfil:dados.perfil} : v);
            toast.success('Usuário atualizado com sucesso');
            setModalEdicao(null);
            carregarUsuarios();
        } catch (error) {
            console.error('Erro ao atualizar usuario', error);
            toast.error('Erro ao atualizar usuário');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const user = usuarios.find(u => u.id === id);
        setModalConfirmacao({ id, nome: user?.nome, estabelecimento: user?.estabelecimento_nome });
    };

    const confirmarExclusao = async () => {
        if (!modalConfirmacao) return;
        try {
            await adminService.delete(`/admin/usuarios/${modalConfirmacao.id}`);
            setSelecionado(null);
            toast.success('Usuário excluído com sucesso');
            carregarUsuarios();
        } catch (error) {
            console.error('Erro ao deletar usuario', error);
            toast.error('Erro ao excluir usuário');
        } finally {
            setModalConfirmacao(null);
        }
    };

    const getPerfilCor = (perfil) => {
        if (perfil === 'dono') return '#28a745';
        if (perfil === 'gerente') return '#007bff';
        if (perfil === 'cozinha') return '#fd7e14';
        return '#6c757d';
    };

    const handleLimparBusca = () => {
        setBusca('');
    };

    const usuariosFiltrados = usuarios.filter(u => (!perfilFiltro || u.perfil === perfilFiltro) && (!estFiltro || u.estabelecimento_nome === estFiltro) && (
        correspondeBusca(u.nome, busca) ||
        correspondeBusca(u.email, busca) ||
        (u.estabelecimento_nome && correspondeBusca(u.estabelecimento_nome, busca))
    ));


    return (
        <>

            <PageHeader className="page-header">
                <div>
                    <h1>Usuários do Sistema</h1>
                    <p className="text-muted">Visualize todos os usuários organizados por estabelecimento</p>
                </div>
                            <button type="button" className="btn btn-primary" onClick={() => setModalCriacao(true)}>
                    <FiUserPlus size={18}/> Novo administrador
                </button>
            </PageHeader>
            {modalCriacao && (
                <CriarAdministradorModal
                    onClose={() => setModalCriacao(false)}
                    onCriado={() => {
                        setModalCriacao(false);
                        setBusca('');
                        setEstFiltro('');
                        setPerfilFiltro('admin');
                        carregarUsuarios();
                    }}
                />
            )}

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
                    placeholder="Buscar por nome, email ou estabelecimento..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
                {busca && (
                    <button className="search-clear" onClick={handleLimparBusca} title="Limpar busca">
                        <FiX size={18} />
                    </button>
                )}
            </SearchBox><div className="ap-filtros" style={{marginBottom:12}}><label>Perfil<select value={perfilFiltro} onChange={e=>setPerfilFiltro(e.target.value)}><option value="">Todos</option>{[...new Set(usuarios.map(e=>e.perfil).filter(Boolean))].sort().map(v=><option key={v}>{v}</option>)}</select></label><label>Estabelecimento<select value={estFiltro} onChange={e=>setEstFiltro(e.target.value)}><option value="">Todos</option>{[...new Set(usuarios.map(e=>e.estabelecimento_nome).filter(Boolean))].sort().map(v=><option key={v}>{v}</option>)}</select></label><button className="btn btn-secondary" onClick={()=>{setBusca('');setPerfilFiltro('');setEstFiltro('');}}>Limpar filtros</button></div>
            <DataTable className="table-responsive">
                <table>

                        <thead>
                            <tr>
                                <th>Usuário</th>
                                <th>Email</th>
                                <th>Perfil</th>
                                <th>Estabelecimento</th>
                                <th className="text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuariosFiltrados.map((user) => (
                                <tr key={user.id} className="imp-detail-row" onClick={() => setSelecionado(user)}>
                                    <td>
                                        <div className="produto-info">
                                            <span className="produto-icon"><FiUser size={18} /></span>
                                            {user.nome}
                                        </div>
                                    </td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span style={{ 
                                            color: getPerfilCor(user.perfil), 
                                            fontWeight: 'bold',
                                            backgroundColor: getPerfilCor(user.perfil) + '22',
                                            padding: '4px 12px',
                                            borderRadius: 12,
                                            fontSize: 12
                                        }}>
                                            {user.perfil}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <FiServer size={14} color="var(--text-muted)" />
                                            {user.estabelecimento_nome || 'Sem estabelecimento'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="acoes"><IconButton className="btn-icon imp-detail-eye" title="Ver detalhes" onClick={event => { event.stopPropagation(); setSelecionado(user); }}><FiEye size={18}/></IconButton></div>
                                    </td>
                                </tr>
                            ))}
                            {usuariosFiltrados.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">
                                        <FiUsers size={32} />
                                        <p>Nenhum usuário encontrado</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                </table>
            </DataTable>
        </>
    )}
</Card>
            {selecionado && <DetalhesRegistroModal titulo="Detalhes do usuário" nome={selecionado.nome} campos={[['Nome',selecionado.nome],['E-mail',selecionado.email],['Perfil',perfis.find(p=>p.valor===selecionado.perfil)?.label || selecionado.perfil],['Estabelecimento',selecionado.estabelecimento_nome || 'Sem estabelecimento'],['Cadastro',selecionado.created_at ? new Date(selecionado.created_at).toLocaleDateString('pt-BR') : 'Não informado']]} onClose={()=>setSelecionado(null)} onEditar={true ? ()=>handleEditar(selecionado) : undefined} onExcluir={true ? ()=>handleDelete(selecionado.id) : undefined} />}
            {modalEdicao && (
                <EditarUsuarioAdminModal alterarSenha={alterarSenha} email={email} handleSubmitEdicao={handleSubmitEdicao} loading={loading} nome={nome} perfil={perfil} perfis={perfis} senha={senha} setAlterarSenha={setAlterarSenha} setEmail={setEmail} setModalEdicao={setModalEdicao} setNome={setNome} setPerfil={setPerfil} setSenha={setSenha} />
            )}

            
            
        {modalConfirmacao && (
                <ExcluirUsuarioAdminModal confirmarExclusao={confirmarExclusao} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
</>
    );
}

export default UsuariosAdmin;
