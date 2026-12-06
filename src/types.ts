// Tipos utilizados pelo sistema

export type StatusPedido = "pending" | "paid" | "cancelled";

export type MetodoPagamento = "card" | "boleto" | "pix";

// Representa uma resposta padrão do sistema
export interface RespostaSistema {
    sucesso: boolean;
    mensagem: string;
}

// Representa os dados de um relatório
export interface Relatorio {
    descricao: string;
    quantidade?: number;
    valor?: number;
}