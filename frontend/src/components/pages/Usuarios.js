import { correspondeBusca } from '../../utils/busca';
import DetalhesRegistroModal from '../modals/DetalhesRegistroModal';
import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import { PERFIS_COM_CORES } from '../../constants/perfis';
import { authService } from '../../services/dominios';
import FormularioUsuarioModal from '../modals/Usuarios/FormularioUsuarioModal';
import EditarUsuarioAdminModal from '../modals/UsuariosAdmin/EditarUsuarioAdminModal';
import ExcluirUsuarioModal from '../modals/Usuarios/ExcluirUsuarioModal';
import { Button, Card, DataTable, IconButton, PageHeader, SearchBox } from '../ui';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiEye, FiPlus, FiUsers, FiUser, FiSearch, FiX, FiAlertCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

function Usuarios() {
    const { usuario } = useAuth();
    const [selecionado, setSelecionado] = useState(null);
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalEdicao, setModalEdicao] = useState(false);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [alterarSenha, setAlterarSenha] = useState(false);
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [perfil, setPerfil] = useState('atendente');
    const [modalConfirmacao, setModalConfirmacao] = useState(null);
    const [busca, setBusca] = useState('');

    const perfis = PERFIS_COM_CORES;
    const perfisFuncionarios = perfis.filter(p => p.valor !== 'dono');

    useEffect(() => {
        if (usuario?.perfil === 'dono' || usuario?.perfil === 'gerente') {
            carregarUsuarios();
        }
    }, [usuario]);

    const carregarUsuarios = async () => {
        setLoading(true);
        try {
            const response = await authService.get('/auth/usuarios');
            setUsuarios(response.data);
        } catch (error) {
            console.error('Erro ao carregar usuarios', error);
            toast.error('Erro ao carregar usuários');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nome || !email || !senha) {
            toast.warning('Preencha todos os campos');
            return;
        }

        setLoading(true);
        try {
            await authService.post('/auth/funcionarios', { nome, email, senha, perfil });
            setNome('');
            setEmail('');
            setSenha('');
            setPerfil('atendente');
            setModalEdicao(false);
            carregarUsuarios();
            toast.success('Usuário criado com sucesso!');
        } catch (error) {
            console.error('Erro ao criar usuario', error);
            toast.error('Erro ao criar usuário');
        } finally {
            setLoading(false);
        }
    };

    const abrirModal = () => {
        setUsuarioEditando(null);
        setAlterarSenha(false);
        setNome('');
        setEmail('');
        setSenha('');
        setPerfil('atendente');
        setModalEdicao(true);
    };

    const fecharModal = () => {
        setUsuarioEditando(null);
        setAlterarSenha(false);
        setModalEdicao(false);
        setNome('');
        setEmail('');
        setSenha('');
        setPerfil('atendente');
    };

    const handleEditar = (user) => {
        setUsuarioEditando(user);
        setNome(user.nome);
        setEmail(user.email);
        setPerfil(user.perfil);
        setSenha('');
        setAlterarSenha(false);
    };

    const handleSubmitEdicao = async (e) => {
        e.preventDefault();
        if (!nome.trim() || !email.trim() || (alterarSenha && senha.length < 6)) {
            toast.warning('Preencha os dados corretamente. A senha deve ter pelo menos 6 caracteres.');
            return;
        }
        setLoading(true);
        try {
            const dados = { nome: nome.trim(), email: email.trim(), perfil };
            if (alterarSenha) dados.senha = senha;
            await authService.put(`/auth/usuarios/${usuarioEditando.id}`, dados);
            setSelecionado(v=>v && v.id === usuarioEditando.id ? {...v,nome:dados.nome,email:dados.email,perfil:dados.perfil} : v);
            fecharModal();
            toast.success('Usuário atualizado com sucesso');
            await carregarUsuarios();
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Erro ao atualizar usuário');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const user = usuarios.find(u => u.id === id);
        setModalConfirmacao({ id, nome: user?.nome });
    };

    const confirmarExclusao = async () => {
        if (!modalConfirmacao) return;
        try {
            await authService.delete(`/auth/usuarios/${modalConfirmacao.id}`);
            carregarUsuarios();
            setSelecionado(null);
            toast.success('Usuário excluído com sucesso');
        } catch (error) {
            console.error('Erro ao excluir usuario', error);
            toast.error('Erro ao excluir usuário');
        } finally {
            setModalConfirmacao(null);
        }
    };

    const getPerfilCor = (perfil) => {
        const p = perfis.find(p => p.valor === perfil);
        return p ? p.cor : '#6c757d';
    };

    const getPerfilLabel = (perfil) => {
        const p = perfis.find(p => p.valor === perfil);
        return p ? p.label : perfil;
    };

    const usuariosFiltrados = usuarios.filter(user =>
        correspondeBusca(user.nome, busca) ||
        correspondeBusca(user.email, busca)
    );

    if (usuario?.perfil !== 'dono' && usuario?.perfil !== 'gerente') {
        return (
            <Card className="card" style={{ textAlign: 'center', padding: 60 }}>
                <FiAlertCircle size={48} color="var(--red)" />
                <h2>Acesso Negado</h2>
                <p className="text-muted">Apenas dono ou gerente podem gerenciar usuários.</p>
            </Card>
        );
    }

    const podeCriar = usuario?.perfil === 'dono';

    return (
        <>

            <PageHeader className="page-header">
                <div>
                    <h1>Usuários</h1>
                    <p className="text-muted">Gerencie os usuários do estabelecimento</p>
                </div>
                {podeCriar && (
                    <Button className="btn btn-primary" onClick={abrirModal}>
                        <FiPlus size={18} style={{ marginRight: 6 }} />
                        Novo Usuário
                    </Button>
                )}
            </PageHeader>

            <Card className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <FiUsers size={18} color="var(--primary)" />
                    <h3 style={{ margin: 0 }}>Lista de Usuários</h3>
                    <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
                        {usuarios.length} registros
                    </span>
                </div>
                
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
                                placeholder="Buscar usuário por nome ou email..."
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                            />
                            {busca && (
                                <button className="search-clear" onClick={() => setBusca('')} title="Limpar busca">
                                    <FiX size={18} />
                                </button>
                            )}
                        </SearchBox>
                        <DataTable className="table-responsive">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Usuário</th>
                                        <th>Email</th>
                                        <th>Perfil</th>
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
                                                    {getPerfilLabel(user.perfil)}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="acoes"><IconButton className="btn-icon imp-detail-eye" title="Ver detalhes" onClick={event => { event.stopPropagation(); setSelecionado(user); }}><FiEye size={18}/></IconButton></div>
                                            </td>
                                        </tr>
                                    ))}
                                    {usuariosFiltrados.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="text-center text-muted">
                                                <FiUsers size={32} />
                                                <p>Nenhum usuário encontrado</p>
                                                <span>Cadastre o primeiro usuário</span>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </DataTable>
                    </>
                )}
            </Card>

            {modalEdicao && (
                <FormularioUsuarioModal email={email} fecharModal={fecharModal} handleSubmit={handleSubmit} loading={loading} nome={nome} perfil={perfil} perfis={perfisFuncionarios} senha={senha} setEmail={setEmail} setNome={setNome} setPerfil={setPerfil} setSenha={setSenha} />
            )}

            {selecionado && <DetalhesRegistroModal titulo="Detalhes do usuário" nome={selecionado.nome} campos={[['Nome',selecionado.nome],['E-mail',selecionado.email],['Perfil',perfis.find(p=>p.valor===selecionado.perfil)?.label || selecionado.perfil],['Cadastro',selecionado.created_at ? new Date(selecionado.created_at).toLocaleDateString('pt-BR') : 'Não informado']]} onClose={()=>setSelecionado(null)} onEditar={podeCriar && perfisFuncionarios.some(p => p.valor === selecionado.perfil) && selecionado.id !== usuario.id ? ()=>handleEditar(selecionado) : undefined} onExcluir={podeCriar && perfisFuncionarios.some(p => p.valor === selecionado.perfil) && selecionado.id !== usuario.id ? ()=>handleDelete(selecionado.id) : undefined} />}
            {usuarioEditando && (
                <EditarUsuarioAdminModal alterarSenha={alterarSenha} email={email} handleSubmitEdicao={handleSubmitEdicao} loading={loading} nome={nome} perfil={perfil} perfis={perfisFuncionarios} senha={senha} setAlterarSenha={setAlterarSenha} setEmail={setEmail} setModalEdicao={fecharModal} setNome={setNome} setPerfil={setPerfil} setSenha={setSenha} />
            )}

            
            
        {modalConfirmacao && (
                <ExcluirUsuarioModal confirmarExclusao={confirmarExclusao} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
</>
    );
}

export default Usuarios;
