import axios from 'axios';

const TOKEN_KEY = 'td_auth_token';

export function getStoredToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function applyToken(token) {
    if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        delete axios.defaults.headers.common['Authorization'];
        localStorage.removeItem(TOKEN_KEY);
    }
}

// Restore token on module load
const saved = getStoredToken();
if (saved) applyToken(saved);

export const authService = {
    async login(username, password) {
        const { data } = await axios.post('/api/auth/login', { username, password });
        applyToken(data.token);
        return data.user;
    },

    async logout() {
        try {
            await axios.post('/api/auth/logout');
        } finally {
            applyToken(null);
        }
    },

    async getUser() {
        const { data } = await axios.get('/api/auth/user');
        return data;
    },
};
