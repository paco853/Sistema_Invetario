import axios from 'axios';

let categoryListCache = null;
const tableCache = new Map();
const tableInflight = new Map();

const cacheKey = (params = {}) => JSON.stringify(
    Object.keys(params)
        .sort()
        .reduce((result, key) => ({ ...result, [key]: params[key] ?? '' }), {})
);

const clearCategoryCache = () => {
    categoryListCache = null;
    tableCache.clear();
    tableInflight.clear();
};

export const categoryService = {
    async list(force = false) {
        if (!force && categoryListCache) {
            return categoryListCache;
        }

        const { data } = await axios.get('/api/categories');
        categoryListCache = data;
        return data;
    },

    async table(params = {}) {
        const requestParams = { paginated: 1, ...params };
        const key = cacheKey(requestParams);

        if (tableCache.has(key)) {
            return tableCache.get(key);
        }

        if (tableInflight.has(key)) {
            return tableInflight.get(key);
        }

        const request = axios.get('/api/categories', { params: requestParams })
            .then(({ data }) => {
                tableCache.set(key, data);
                tableInflight.delete(key);
                return data;
            })
            .catch((error) => {
                tableInflight.delete(key);
                throw error;
            });

        tableInflight.set(key, request);
        const data = await request;
        return data;
    },

    async create(category) {
        const { data } = await axios.post('/api/categories', category);
        clearCategoryCache();
        return data;
    },

    async update(id, category) {
        const { data } = await axios.post(`/api/categories/${id}`, category);
        clearCategoryCache();
        return data;
    },

    async remove(id) {
        const { data } = await axios.delete(`/api/categories/${id}`);
        clearCategoryCache();
        return data;
    },
};
