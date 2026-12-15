export const normalizarBusca = valor =>
    String(valor ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

export const correspondeBusca = (valor, busca) =>
    normalizarBusca(valor).includes(normalizarBusca(busca));