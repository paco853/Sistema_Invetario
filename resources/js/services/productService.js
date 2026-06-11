import axios from 'axios';
import { clearInventoryCache } from './inventoryMovementService';

const tableCache = new Map();
const tableInflight = new Map();
const detailCache = new Map();

let _pointOfSaleDirty = false;
export const consumePointOfSaleDirty = () => {
    const dirty = _pointOfSaleDirty;
    _pointOfSaleDirty = false;
    return dirty;
};

const cacheKey = (params = {}) => JSON.stringify(
    Object.keys(params)
        .sort()
        .reduce((result, key) => ({ ...result, [key]: params[key] ?? '' }), {})
);

export const clearProductCache = () => {
    tableCache.clear();
    tableInflight.clear();
    detailCache.clear();
    clearInventoryCache();
};

const toFormData = (product) => {
    const formData = new FormData();

    formData.append('category_id', product.category_id ?? '');
    formData.append('code', product.code ?? '');
    formData.append('name', product.name ?? '');
    formData.append('brand', product.brand ?? '');
    formData.append('material', product.material ?? '');
    formData.append('min_stock', product.min_stock ?? 0);
    formData.append('description', product.description ?? '');
    formData.append(
        'variants',
        JSON.stringify((product.variants ?? []).map(({ image, ...variant }) => variant))
    );

    if (product.image) {
        formData.append('image', product.image);
    }

    (product.variants ?? []).forEach((variant, index) => {
        if (variant.image) {
            formData.append(`variant_images[${index}]`, variant.image);
        }
    });

    return formData;
};

export const productService = {
    async list() {
        const { data } = await axios.get('/api/products');
        return data;
    },

    async table(params = {}) {
        const requestParams = { summary: 1, ...params };
        const key = cacheKey(requestParams);

        if (tableCache.has(key)) {
            return tableCache.get(key);
        }

        if (tableInflight.has(key)) {
            return tableInflight.get(key);
        }

        const request = axios.get('/api/products', { params: requestParams })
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

    async detail(id) {
        if (detailCache.has(id)) {
            return detailCache.get(id);
        }

        const { data } = await axios.get(`/api/products/${id}`);
        detailCache.set(id, data);
        return data;
    },

    async create(product) {
        const { data } = await axios.post('/api/products', toFormData(product), {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        clearProductCache();
        _pointOfSaleDirty = true;
        return data;
    },

    async update(id, product) {
        const { data } = await axios.post(`/api/products/${id}`, toFormData(product), {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        clearProductCache();
        _pointOfSaleDirty = true;
        return data;
    },

    async remove(id) {
        const { data } = await axios.delete(`/api/products/${id}`);
        clearProductCache();
        _pointOfSaleDirty = true;
        return data;
    },
};
