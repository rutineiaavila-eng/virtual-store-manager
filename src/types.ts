// Tipos e interfaces que representam as entidades do sistema

export type OrderStatus = "pending" | "paid" | "cancelled";

export type PaymentMethod = "card" | "boleto" | "pix";

// Representa os dados de um cliente
export interface Client {
    id?: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
}

// Representa os dados de um produto
export interface Product {
    id?: number;
    name: string;
    description?: string;
    price: number;
}

// Representa os dados do estoque
export interface Stock {
    id?: number | null;
    product_id: number;
    product_name?: string;
    quantity: number;
    updated_at?: Date | null;
}

// Representa um item do pedido
export interface OrderItem {
    product_id: number;
    quantity: number;
}

// Representa os dados de um pedido
export interface Order {
    id?: number;
    client_id: number;
    items: OrderItem[];
    total?: number;
    status?: OrderStatus;
}

// Representa os dados de um pagamento
export interface Payment {
    id?: number;
    order_id: number;
    payment_method: PaymentMethod;
    amount: number;
}
