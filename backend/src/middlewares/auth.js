const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
async function autenticar(req,res,next) {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
    let decoded;
    try { decoded = jwt.verify(token || '', process.env.JWT_SECRET); } catch { return res.status(401).json({ mensagem: 'Sessão inválida ou expirada' }); }
    try {
        const usuario = await Usuario.buscarPorId(decoded.id);
        if (!usuario || Number(decoded.versao || 0) !== Number(usuario.sessao_versao || 0)) return res.status(401).json({ mensagem: 'Usuário não encontrado' });
        req.usuarioId = usuario.id;
        req.usuario = usuario;
        next();
    } catch (error) { next(error); }
}
autenticar.permitir = (...perfis) => (req,res,next) => {
    if (!perfis.includes(req.usuario?.perfil) || (req.usuario.perfil !== 'admin' && !req.usuario.estabelecimento_id)) return res.status(403).json({ mensagem: 'Acesso negado' });
    next();
};
module.exports = autenticar;
