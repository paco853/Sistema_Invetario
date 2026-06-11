export const formatMoney = (value, currency = 'Bs') => {
    const amount = Number(value || 0);

    return `${currency} ${amount.toFixed(2)}`;
};
