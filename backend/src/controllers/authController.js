const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const { gerarToken } = require('../config/jwt');
const { logAction } = require('../utils/logHelper');

async function registrar(req, res) {
    const { nome, email, senha, perfil } = req.body;

    if (typeof nome !== 'string' || !nome.trim() || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof senha !== 'string' || senha.length < 6 || Buffer.byteLength(senha) > 72) {
        return res.status(400).json({ mensagem: 'Nome, email e senha sao obrigatorios' });
    }

    const usuarioExistente = await Usuario.buscarPorEmail(email);
    if (usuarioExistente) {
        return res.status(409).json({ mensagem: 'Email ja cadastrado' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const usuarioId = await Usuario.criar({ nome, email, senha: senhaHash, perfil: 'atendente', estabelecimento_id: null });
    const token = gerarToken(usuarioId, null);

    const usuario = await Usuario.buscarPorId(usuarioId);

    res.status(201).json({ token, usuario });
}

async function login(req, res) {
    const { email, senha } = req.body;

    if (typeof email !== 'string' || typeof senha !== 'string' || !email || !senha || Buffer.byteLength(senha) > 72) {
        return res.status(400).json({ mensagem: 'Email e senha sao obrigatorios' });
    }

    const usuario = await Usuario.buscarPorEmail(email);
    if (!usuario) {
        return res.status(401).json({ mensagem: 'Email ou senha invalidos' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
        return res.status(401).json({ mensagem: 'Email ou senha invalidos' });
    }

    const token = gerarToken(usuario.id, usuario.estabelecimento_id, usuario.sessao_versao || 0);

    let estabelecimento_nome = null;
    if (usuario.estabelecimento_id) {
        const db = require('../config/database');
        const [rows] = await db.execute(
            'SELECT nome FROM estabelecimentos WHERE id = ?',
            [usuario.estabelecimento_id]
        );
        estabelecimento_nome = rows[0]?.nome || null;
    }

    await logAction(usuario.id, usuario.estabelecimento_id, 'Auth', 'Login', `Usuário ${usuario.email} fez login`, req.ip);

    res.json({ 
        token, 
        usuario: { 
            id: usuario.id, 
            nome: usuario.nome, 
            email: usuario.email, 
            perfil: usuario.perfil, 
            estabelecimento_id: usuario.estabelecimento_id,
            estabelecimento_nome
        } 
    });
}


async function criarFuncionario(req, res) {
    const { nome, email, senha, perfil } = req.body;
    const donoId = req.usuarioId;

    const dono = await Usuario.buscarPorId(donoId);
    if (dono.perfil !== 'dono' || !dono.estabelecimento_id || !['atendente','cozinha','gerente'].includes(perfil || 'atendente')) {
        return res.status(403).json({ mensagem: 'Apenas dono pode criar funcionarios' });
    }

    if (typeof nome !== 'string' || !nome.trim() || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof senha !== 'string' || senha.length < 6 || Buffer.byteLength(senha) > 72) {
        return res.status(400).json({ mensagem: 'Nome, email e senha sao obrigatorios' });
    }

    const usuarioExistente = await Usuario.buscarPorEmail(email);
    if (usuarioExistente) {
        return res.status(409).json({ mensagem: 'Email ja cadastrado' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const usuarioId = await Usuario.criar({ 
        nome, 
        email, 
        senha: senhaHash, 
        perfil: perfil || 'atendente', 
        estabelecimento_id: dono.estabelecimento_id 
    });

    const usuario = await Usuario.buscarPorId(usuarioId);
    res.status(201).json({ mensagem: 'Funcionario criado com sucesso', usuario });
}

async function listarUsuarios(req, res) {
    const usuario_id = req.usuarioId;
    const usuario = await Usuario.buscarPorId(usuario_id);
    
    if (usuario.perfil !== 'dono' && usuario.perfil !== 'gerente') {
        return res.status(403).json({ mensagem: 'Acesso negado. Apenas dono ou gerente podem listar usuarios' });
    }

    const usuarios = await Usuario.listarPorEstabelecimento(usuario.estabelecimento_id, usuario_id);
    res.json(usuarios);
}

async function atualizarPerfilFuncionario(req, res) {
    const { id } = req.params;
    const { perfil } = req.body;
    const usuario_id = req.usuarioId;
    
    const usuario = await Usuario.buscarPorId(usuario_id);
    if (usuario.perfil !== 'dono') {
        return res.status(403).json({ mensagem: 'Acesso negado. Apenas dono pode alterar perfis' });
    }

    const alvo = await Usuario.buscarPorId(id);
    if (!usuario.estabelecimento_id || !alvo || alvo.estabelecimento_id !== usuario.estabelecimento_id || !['atendente','cozinha','gerente'].includes(alvo.perfil) || String(id) === String(usuario_id) || !['atendente','cozinha','gerente'].includes(perfil)) return res.status(403).json({ mensagem: 'Operação não autorizada' });
    await Usuario.atualizarPerfil(id, perfil);
    res.json({ mensagem: 'Perfil atualizado com sucesso' });
}

async function atualizarFuncionario(req, res, next) {
    const { id } = req.params;
    const dono = req.usuario;
    const { nome, email, perfil, senha } = req.body;
    const perfis = ['atendente', 'cozinha', 'gerente'];
    if (!dono || dono.perfil !== 'dono' || !dono.estabelecimento_id || String(id) === String(dono.id)) {
        return res.status(403).json({ mensagem: 'Operação não autorizada' });
    }
    if (typeof nome !== 'string' || !nome.trim() || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !perfis.includes(perfil) || (senha !== undefined && (typeof senha !== 'string' || senha.length < 6 || Buffer.byteLength(senha) > 72))) {
        return res.status(400).json({ mensagem: 'Dados inválidos. A senha deve ter pelo menos 6 caracteres e até 72 bytes.' });
    }
    try {
        const db = require('../config/database');
        const alvo = await Usuario.buscarPorId(id);
        if (!alvo || alvo.estabelecimento_id !== dono.estabelecimento_id || !perfis.includes(alvo.perfil)) {
            return res.status(403).json({ mensagem: 'Operação não autorizada' });
        }
        const existente = await Usuario.buscarPorEmail(email.trim());
        if (existente && String(existente.id) !== String(id)) return res.status(409).json({ mensagem: 'Email já cadastrado' });
        const dados = [nome.trim(), email.trim(), perfil];
        if (senha !== undefined) dados.push(await bcrypt.hash(senha, 10));
        dados.push(id, dono.estabelecimento_id);
        const [resultado] = await db.execute(`UPDATE usuarios SET nome = ?, email = ?, perfil = ?${senha !== undefined ? ', senha = ?' : ''} WHERE id = ? AND estabelecimento_id = ? AND perfil IN ('atendente','cozinha','gerente')`, dados);
        if (!resultado.affectedRows) return res.status(403).json({ mensagem: 'Operação não autorizada' });
        await logAction(dono.id, dono.estabelecimento_id, 'Auth', 'Editou Usuário', `Editou usuário "${nome.trim()}" (ID: ${id})`, req.ip);
        res.json({ mensagem: 'Usuário atualizado com sucesso' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensagem: 'Email já cadastrado' });
        next(error);
    }
}

async function deletarUsuario(req, res) {
    const { id } = req.params;
    const usuario_id = req.usuarioId;
    
    const usuario = await Usuario.buscarPorId(usuario_id);
    if (usuario.perfil !== 'dono') {
        return res.status(403).json({ mensagem: 'Acesso negado. Apenas dono pode deletar usuarios' });
    }

    const alvo = await Usuario.buscarPorId(id);
    if (!usuario.estabelecimento_id || !alvo || alvo.estabelecimento_id !== usuario.estabelecimento_id || !['atendente','cozinha','gerente'].includes(alvo.perfil) || String(id) === String(usuario_id)) return res.status(403).json({ mensagem: 'Operação não autorizada' });
    await Usuario.deletar(id);
    res.json({ mensagem: 'Usuario deletado com sucesso' });
}

async function atualizarPerfilUsuario(req, res) {
    const { nome, email } = req.body;
    const usuario_id = req.usuarioId;
    const db = require('../config/database');
    
    const [emailExistente] = await db.execute('SELECT id FROM usuarios WHERE email = ? AND id != ?', [email, usuario_id]);
    if (emailExistente.length > 0) {
        return res.status(409).json({ mensagem: 'Email ja cadastrado por outro usuario' });
    }

    await db.execute('UPDATE usuarios SET nome = ?, email = ? WHERE id = ?', [nome, email, usuario_id]);
    
    res.json({ mensagem: 'Perfil atualizado com sucesso' });
}

async function alterarSenha(req, res) {
    const { senha_atual, nova_senha } = req.body;
    const usuario_id = req.usuarioId;
    const db = require('../config/database');

    const [rows] = await db.execute('SELECT senha FROM usuarios WHERE id = ?', [usuario_id]);
    const usuario = rows[0];

    if (typeof senha_atual !== 'string' || typeof nova_senha !== 'string' || nova_senha.length < 6 || Buffer.byteLength(nova_senha) > 72) return res.status(400).json({ mensagem: 'Senha inválida' });
    const senhaValida = await bcrypt.compare(senha_atual, usuario.senha);
    if (!senhaValida) {
        return res.status(401).json({ mensagem: 'Senha atual incorreta' });
    }

    const novaSenhaHash = await bcrypt.hash(nova_senha, 10);
    await db.execute('UPDATE usuarios SET senha = ? WHERE id = ?', [novaSenhaHash, usuario_id]);
    
    res.json({ mensagem: 'Senha alterada com sucesso' });
}

module.exports = { 
    registrar, 
    login, 
    criarFuncionario, 
    listarUsuarios, 
    atualizarPerfilFuncionario,
    atualizarFuncionario, 
    deletarUsuario,
    atualizarPerfilUsuario,
    alterarSenha
};
