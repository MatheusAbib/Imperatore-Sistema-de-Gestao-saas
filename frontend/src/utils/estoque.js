function partes(valor) {
    const m = String(valor || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    const p = m.slice(1).map(Number);
    const d = new Date(Date.UTC(p[0], p[1]-1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1]-1 && d.getUTCDate() === p[2] ? p : null;
}
export function diasValidade(valor) {
    const p = partes(valor);
    if (!p) return null;
    const hoje = new Date();
    return (Date.UTC(p[0],p[1]-1,p[2]) - Date.UTC(hoje.getFullYear(),hoje.getMonth(),hoje.getDate())) / 86400000;
}
export function dataEstoque(valor) {
    const p = partes(valor);
    return p ? `${String(p[2]).padStart(2,'0')}/${String(p[1]).padStart(2,'0')}/${p[0]}` : '—';
}

export const nomesValidade = { vencido: 'Vencido', hoje: 'Vence hoje', breve: 'Próximo do vencimento', regular: 'Dentro da validade', 'sem-data': 'Sem data válida' };
export function statusValidade(valor) {
    const d = diasValidade(valor);
    return d === null ? 'sem-data' : d < 0 ? 'vencido' : d === 0 ? 'hoje' : d <= 7 ? 'breve' : 'regular';
}
