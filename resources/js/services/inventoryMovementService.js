import axios from 'axios';

const stockCache = new Map();
const stockInflight = new Map();
let movementsCache = null;
let movementsInflight = null;
const historyCache = new Map();

const cacheKey = (params = {}) => JSON.stringify(
    Object.keys(params)
        .sort()
        .reduce((result, key) => ({ ...result, [key]: params[key] ?? '' }), {})
);

export const clearInventoryCache = () => {
    stockCache.clear();
    stockInflight.clear();
    movementsCache = null;
    movementsInflight = null;
    historyCache.clear();
};

export const inventoryMovementService = {
    async list() {
        if (movementsCache) {
            return movementsCache;
        }

        if (movementsInflight) {
            return movementsInflight;
        }

        movementsInflight = axios.get('/api/inventory-movements')
            .then(({ data }) => {
                movementsCache = data;
                movementsInflight = null;
                return data;
            })
            .catch((error) => {
                movementsInflight = null;
                throw error;
            });

        return movementsInflight;
    },

    async stock(params = {}) {
        const key = cacheKey(params);

        if (stockCache.has(key)) {
            return stockCache.get(key);
        }

        if (stockInflight.has(key)) {
            return stockInflight.get(key);
        }

        const request = axios.get('/api/inventory-stock', { params })
            .then(({ data }) => {
                stockCache.set(key, data);
                stockInflight.delete(key);
                return data;
            })
            .catch((error) => {
                stockInflight.delete(key);
                throw error;
            });

        stockInflight.set(key, request);
        const data = await request;
        return data;
    },

    async history(variantId) {
        if (historyCache.has(variantId)) {
            return historyCache.get(variantId);
        }

        const { data } = await axios.get('/api/inventory-movements', {
            params: { product_variant_id: variantId },
        });
        historyCache.set(variantId, data);
        return data;
    },

    async create(movement) {
        const { data } = await axios.post('/api/inventory-movements', movement);
        clearInventoryCache();
        return data;
    },

    async updateVariantControl(variantId, payload) {
        const { data } = await axios.post(`/api/product-variants/${variantId}/inventory-control`, payload);
        clearInventoryCache();
        return data;
    },
};
