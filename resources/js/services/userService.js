import axios from 'axios';

let usersCache = null;
let usersInflight = null;

export const clearUserCache = () => {
    usersCache = null;
    usersInflight = null;
};

export const userService = {
    async list(params = {}) {
        const hasParams = Object.keys(params).length > 0;

        if (!hasParams && usersCache) {
            return usersCache;
        }

        if (!hasParams && usersInflight) {
            return usersInflight;
        }

        const request = axios.get('/api/users', { params })
            .then(({ data }) => {
                if (!hasParams) {
                    usersCache = data;
                    usersInflight = null;
                }

                return data;
            })
            .catch((error) => {
                if (!hasParams) {
                    usersInflight = null;
                }

                throw error;
            });

        if (!hasParams) {
            usersInflight = request;
        }

        return request;
    },

    async create(payload) {
        const { data } = await axios.post('/api/users', payload);
        clearUserCache();
        return data;
    },

    async update(id, payload) {
        const { data } = await axios.post(`/api/users/${id}`, payload);
        clearUserCache();
        return data;
    },

    async remove(id) {
        const { data } = await axios.delete(`/api/users/${id}`);
        clearUserCache();
        return data;
    },
};
