import type { AuthProvider } from 'react-admin';

const API_URL = 'http://localhost:8000/api';

const authProvider: AuthProvider = {
  login: async ({ username, password }) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: username, password }),
    });

    if (!response.ok) throw new Error('Credenciales incorrectas');

    const { access_token, refresh_token } = await response.json();
    localStorage.setItem('token', access_token);
    localStorage.setItem('refreshToken', refresh_token);
    return Promise.resolve();
  },

  logout: async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    return Promise.resolve();
  },

  checkError: async (error) => {
    const status = error.status;
    if (status === 401 || status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      return Promise.reject();
    }
    return Promise.resolve();
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No autenticado');
    return Promise.resolve();
  },

  getIdentity: async () => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No autenticado');

    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) throw new Error('Error al obtener usuario');

    const user = await response.json();
    return {
      id: user.id,
      fullName: user.nombre || user.email,
    };
  },

  getPermissions: async () => {
    const token = localStorage.getItem('token');
    if (!token) return Promise.reject();

    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) return Promise.reject();

    const user = await response.json();
    return Promise.resolve(user.role);
  },
};

export default authProvider;
