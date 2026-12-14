export const PERFIS_COM_CORES = [
    { valor: 'atendente', label: 'Atendente', cor: '#6c757d' },
    { valor: 'cozinha', label: 'Cozinha', cor: '#fd7e14' },
    { valor: 'gerente', label: 'Gerente', cor: '#007bff' },
    { valor: 'dono', label: 'Dono', cor: '#28a745' }
];

export const PERFIS = PERFIS_COM_CORES.map(({ valor, label }) => ({ valor, label }));
