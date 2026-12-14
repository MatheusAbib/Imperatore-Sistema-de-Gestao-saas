function partes(valor) {
    const m = String(valor || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m.slice(1).map(Number) : null;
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
