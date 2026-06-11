export const calculateLineTotal = (item) => (
    Number(item?.sale_price || item?.unit_price || 0) * Number(item?.quantity || 0)
);

export const calculateSubtotal = (items = []) => (
    items.reduce((total, item) => total + calculateLineTotal(item), 0)
);

export const calculateDiscount = (discount, subtotal) => (
    Math.min(Number(discount || 0), Number(subtotal || 0))
);

export const calculateSaleTotal = (subtotal, discount) => (
    Math.max(0, Number(subtotal || 0) - Number(discount || 0))
);
