import axios from 'axios';

let groupedCatalogCache = null;

export const productCatalogService = {
    async grouped(force = false) {
        if (!force && groupedCatalogCache) {
            return groupedCatalogCache;
        }

        const { data } = await axios.get('/api/product-catalog-items');
        groupedCatalogCache = data;
        return data;
    },

    async create(item) {
        const { data } = await axios.post('/api/product-catalog-items', item);
        groupedCatalogCache = null;
        return data;
    },

    async remove(id) {
        const { data } = await axios.delete(`/api/product-catalog-items/${id}`);
        groupedCatalogCache = null;
        return data;
    },
};
