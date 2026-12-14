export const paginarLista = (lista, pagina, itensPorPagina) => lista.slice((pagina - 1) * itensPorPagina, pagina * itensPorPagina);
