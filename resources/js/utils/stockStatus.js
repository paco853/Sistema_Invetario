export const STOCK_STATUS = {
    IN_STOCK: 'En stock',
    LOW_STOCK: 'Stock bajo',
    OUT_OF_STOCK: 'Agotado',
    NO_STOCK: 'Sin stock',
};

export const stockStatusClasses = {
    [STOCK_STATUS.IN_STOCK]: 'bg-green-50 text-green-700',
    [STOCK_STATUS.LOW_STOCK]: 'bg-amber-50 text-amber-700',
    [STOCK_STATUS.OUT_OF_STOCK]: 'bg-red-50 text-red-600',
    [STOCK_STATUS.NO_STOCK]: 'bg-red-50 text-red-600',
};

export const getStockStatusClass = (status, fallback = STOCK_STATUS.IN_STOCK) => (
    stockStatusClasses[status] ?? stockStatusClasses[fallback]
);

export const isStockAlert = (status) => (
    status === STOCK_STATUS.LOW_STOCK || status === STOCK_STATUS.OUT_OF_STOCK
);
