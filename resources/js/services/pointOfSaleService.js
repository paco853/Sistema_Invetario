import axios from 'axios';
import { clearInventoryCache } from './inventoryMovementService';
import { clearProductCache } from './productService';

const productCache = new Map();
const productInflight = new Map();

const cacheKey = (params = {}) => JSON.stringify(
    Object.keys(params)
        .sort()
        .reduce((result, key) => ({ ...result, [key]: params[key] ?? '' }), {})
);

export const clearPointOfSaleCache = () => {
    productCache.clear();
    productInflight.clear();
};

export const pointOfSaleService = {
    async products(params = {}, force = false) {
        const requestParams = { per_page: 48, ...params };
        const key = cacheKey(requestParams);

        if (!force && productCache.has(key)) {
            return productCache.get(key);
        }

        if (!force && productInflight.has(key)) {
            return productInflight.get(key);
        }

        const request = axios.get('/api/inventory-stock', { params: requestParams })
            .then(({ data }) => {
                productCache.set(key, data);
                productInflight.delete(key);
                return data;
            })
            .catch((error) => {
                productInflight.delete(key);
                throw error;
            });

        productInflight.set(key, request);
        const data = await request;
        return data;
    },

    async confirmSale(payload) {
        const { data } = await axios.post('/api/sales', payload);
        clearPointOfSaleCache();
        clearInventoryCache();
        clearProductCache();
        return data;
    },
};
