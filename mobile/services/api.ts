import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Android emulator needs 10.0.2.2 instead of localhost
const getApiUrl = () => {
  const configured = Constants.expoConfig?.extra?.apiUrl;
  if (configured && !configured.includes('localhost')) return configured;
  if (Platform.OS === 'android') return 'http://10.0.2.2:8000/api';
  return configured || 'http://localhost:8000/api';
};

const API_URL = getApiUrl();

class ApiClient {
  private client: AxiosInstance;
  private static instance: ApiClient;

  private constructor() {
    this.client = axios.create({ baseURL: API_URL, timeout: 30000, headers: { 'Content-Type': 'application/json' } });

    this.client.interceptors.request.use(async (config) => {
      const token = await SecureStore.getItemAsync('accessToken');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          const refreshToken = await SecureStore.getItemAsync('refreshToken');
          if (refreshToken) {
            try {
              const res = await axios.post(`${API_URL}/auth/refresh`, { refresh_token: refreshToken });
              await SecureStore.setItemAsync('accessToken', res.data.access_token);
              await SecureStore.setItemAsync('refreshToken', res.data.refresh_token);
              if (error.config) { error.config.headers.Authorization = `Bearer ${res.data.access_token}`; return this.client.request(error.config); }
            } catch { await SecureStore.deleteItemAsync('accessToken'); await SecureStore.deleteItemAsync('refreshToken'); }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  static getInstance() { if (!ApiClient.instance) ApiClient.instance = new ApiClient(); return ApiClient.instance; }
  getClient() { return this.client; }
}

export const apiClient = ApiClient.getInstance().getClient();
export const api = apiClient;
