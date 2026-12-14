const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { logAction } = require('../utils/logHelper');
const hash = v => crypto.createHash('sha256').update(v).digest('hex');
const mensagem = 'Se o e-mail estiver cadastrado, você receberá um link de recuperação.';
async function limite(chave, max) {
    const janela = Math.floor(Date.now() / 900000);
    const id = hash(chave);
    await db.execute('INSERT INTO recuperacao_limites (chave,janela,total) VALUES (?,?,1) ON DUPLICATE KEY UPDATE total=IF(janela=VALUES(janela),total+1,1),janela=VALUES(janela)', [id,janela]);
    const [[r]] = await db.execute('SELECT total FROM recuperacao_limites WHERE chave=?',[id]);
    return r.total <= max;
}
async function solicitar(req,res) {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({mensagem:'Informe um e-mail válido.'});
    try {
        if (!await limite('ip:'+req.ip,20) || !await limite('email:'+email,3)) return res.json({mensagem});
        const [[u]] = await db.execute('SELECT id,email,senha FROM usuarios WHERE email=?',[email]);
        if (u) {
            const token = crypto.randomBytes(32).toString('hex');
            const url = new URL(process.env.FRONTEND_URL);
            if (url.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(url.hostname)) throw new Error('URL inválida');
            url.hash = 'redefinir-senha='+token;
            await db.execute('DELETE FROM recuperacao_senha WHERE expira<=NOW()');
            await db.execute('INSERT INTO recuperacao_senha VALUES (?,?,?,?,DATE_ADD(NOW(), INTERVAL 15 MINUTE))',[hash(token),u.id,u.senha,u.email]);
            const link = url.href.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
            const resposta = await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},signal:AbortSignal.timeout(10000),body:JSON.stringify({sender:{name:'Imperatore',email:process.env.BREVO_SENDER_EMAIL},to:[{email:u.email}],subject:'Redefinição de senha | Imperatore',htmlContent:`<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f3efe9;font-family:Arial,sans-serif;color:#2c2c2c"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3efe9"><tr><td align="center" style="padding:32px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #ded8d2;border-radius:12px;overflow:hidden"><tr><td style="background:#2c2c2c;padding:26px 32px;border-bottom:4px solid #b85a3a"><span style="font-size:26px;font-weight:bold;color:#ffffff">Imperatore</span><div style="font-size:12px;color:#d8cec5;margin-top:6px">Sistema de Gestão de Estabelecimentos</div></td></tr><tr><td style="padding:32px"><div style="font-size:12px;font-weight:bold;color:#a34f34;letter-spacing:1px">SEGURANÇA DA CONTA</div><h1 style="font-size:26px;line-height:1.25;margin:12px 0 18px">Redefina sua senha</h1><p style="font-size:15px;line-height:1.7;color:#514b46">Recebemos uma solicitação para recuperar o acesso à sua conta no Imperatore. Para criar uma nova senha, utilize o botão abaixo.</p><table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0"><tr><td bgcolor="#b85a3a" style="border-radius:7px"><a href="${link}" style="display:inline-block;padding:15px 24px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold">Redefinir minha senha</a></td></tr></table><div style="background:#f5efeb;border:1px solid #e7d9cf;border-radius:8px;padding:16px;font-size:14px;line-height:1.6"><strong>Link válido por 15 minutos</strong><br>Por segurança, o link pode ser utilizado apenas uma vez.</div><p style="font-size:14px;line-height:1.7;color:#706963;margin-top:24px">Não solicitou a recuperação? Ignore este e-mail. Sua senha permanecerá inalterada.</p></td></tr><tr><td style="padding:20px 32px;background:#f4f2ef;border-top:1px solid #e0dcd8;font-size:12px;line-height:1.6;color:#706963"><strong style="color:#2c2c2c">Equipe Imperatore</strong><br>Mensagem automática de segurança. Não compartilhe este link.</td></tr></table></td></tr></table></body></html>`})});
            if (!resposta.ok) { await db.execute('DELETE FROM recuperacao_senha WHERE token_hash=?',[hash(token)]); console.error('Brevo: HTTP '+resposta.status); }
        }
    } catch(e) { console.error('Falha na recuperação:',e.code || e.name); }
    res.json({mensagem});
}
async function redefinir(req,res) {
    const {token,senha} = req.body;
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token) || typeof senha !== 'string' || senha.length<6 || Buffer.byteLength(senha)>72) return res.status(400).json({mensagem:'Link ou senha inválidos.'});
    let c;
    try {
        if (!await limite('reset:'+req.ip,30)) return res.status(429).json({mensagem:'Tente novamente mais tarde.'});
        c=await db.getConnection(); await c.beginTransaction();
        const [[r]]=await c.execute('SELECT * FROM recuperacao_senha WHERE token_hash=? AND expira>NOW() FOR UPDATE',[hash(token)]);
        const [[u]]=r ? await c.execute('SELECT * FROM usuarios WHERE id=? FOR UPDATE',[r.usuario_id]) : [[]];
        if (!r || !u || u.senha!==r.senha_snapshot || u.email!==r.email_snapshot) { await c.rollback(); return res.status(400).json({mensagem:'Link inválido ou expirado. Solicite outro.'}); }
        await c.execute('UPDATE usuarios SET senha=?,sessao_versao=sessao_versao+1 WHERE id=?',[await bcrypt.hash(senha,10),u.id]);
        await c.execute('DELETE FROM recuperacao_senha WHERE usuario_id=?',[u.id]); await c.commit();
        await logAction(u.id,u.estabelecimento_id,'Auth','Redefiniu senha','Senha redefinida por recuperação',req.ip).catch(()=>{});
        res.json({mensagem:'Senha redefinida com sucesso.'});
    } catch(e) { if(c) await c.rollback(); res.status(500).json({mensagem:'Não foi possível redefinir a senha.'}); } finally { if(c) c.release(); }
}
module.exports={solicitar,redefinir};
