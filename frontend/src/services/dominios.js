import api from './api';

const criarServico = (prefixo) => {
    const validar = (rota) => {
        if (rota !== prefixo && !rota.startsWith(`${prefixo}/`) && !rota.startsWith(`${prefixo}?`)) {
            throw new Error(`Rota fora do domínio: ${rota}`);
        }
        return rota;
    };
    return {
        get: (rota, ...args) => api.get(validar(rota), ...args),
        post: (rota, ...args) => api.post(validar(rota), ...args),
        put: (rota, ...args) => api.put(validar(rota), ...args),
        delete: (rota, ...args) => api.delete(validar(rota), ...args),
        patch: (rota, ...args) => api.patch(validar(rota), ...args)
    };
};

export const notificacoesService = criarServico('/notificacoes');
export const adminService = criarServico('/admin');
export const analiseService = criarServico('/analise');
export const produtosService = criarServico('/produtos');
export const comandasService = criarServico('/comandas');
export const pedidosService = criarServico('/pedidos');
export const authService = criarServico('/auth');
export const ingredientesService = criarServico('/ingredientes');
export const fornecedoresService = criarServico('/fornecedores');
export const lotesService = criarServico('/lotes');
export const logsService = criarServico('/logs');
