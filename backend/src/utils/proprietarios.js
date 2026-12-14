function validarCnpj(valor) {
    if (valor == null || valor === '') return;
    const cnpj = typeof valor === 'string' && /^[0-9.\/-]+$/.test(valor) ? valor.replace(/\D/g, '') : '';
    const digito = (base, pesos) => { const resto = [...base].reduce((s,d,i)=>s+Number(d)*pesos[i],0)%11; return resto < 2 ? 0 : 11-resto; };
    if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj) || Number(cnpj[12]) !== digito(cnpj.slice(0,12),[5,4,3,2,9,8,7,6,5,4,3,2]) || Number(cnpj[13]) !== digito(cnpj.slice(0,13),[6,5,4,3,2,9,8,7,6,5,4,3,2])) throw Object.assign(new Error('CNPJ inválido'),{status:400});
}
function validar(body) {
    validarCnpj(body.cnpj);
    const lista = body.proprietarios ?? ((body.nome_dono || body.cpf_dono) ? [{nome:body.nome_dono,cpf:body.cpf_dono}] : []);
    const falhar = mensagem => { throw Object.assign(new Error(mensagem), {status:400}); };
    if (!Array.isArray(lista)) falhar('Proprietários inválidos');
    const cpfs = new Set();
    return lista.map(p => {
        const nome = typeof p?.nome === 'string' ? p.nome.trim() : '';
        const cpf = typeof p?.cpf === 'string' ? p.cpf.replace(/\D/g,'') : '';
        if (!nome || nome.length > 255 || cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) falhar('Informe nome e CPF válido de cada proprietário');
        for (const n of [9,10]) {
            const soma = [...cpf.slice(0,n)].reduce((s,d,i)=>s+Number(d)*(n+1-i),0);
            if (Number(cpf[n]) !== (soma*10%11)%10) falhar('CPF inválido');
        }
        if (cpfs.has(cpf)) falhar('CPF duplicado entre proprietários');
        cpfs.add(cpf);
        return {nome,cpf};
    });
}
async function salvar(connection,id,lista) {
    await connection.execute('DELETE FROM estabelecimento_proprietarios WHERE estabelecimento_id=?',[id]);
    for (const p of lista) await connection.execute('INSERT INTO estabelecimento_proprietarios (estabelecimento_id,nome,cpf) VALUES (?,?,?)',[id,p.nome,p.cpf]);
}
module.exports = {validar,salvar};

