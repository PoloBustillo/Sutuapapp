import type { DataProvider } from 'react-admin';
import { fetchUtils } from 'react-admin';

const API_URL = 'http://localhost:8000/api';

const httpClient = (url: string, options: any = {}) => {
  const token = localStorage.getItem('token');
  if (token) {
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return fetchUtils.fetchJson(url, options);
};

const dataProvider: DataProvider = {
  getList: async (resource, params) => {
    const { page, perPage } = params.pagination || { page: 1, perPage: 25 };
    const { field, order } = params.sort || { field: 'id', order: 'ASC' };
    
    const query: Record<string, string> = {
      page: String(page),
      limit: String(perPage),
      sort: field,
      order: (order || 'ASC').toLowerCase(),
    };

    const url = `${API_URL}/${resource}?${new URLSearchParams(query).toString()}`;
    const { json } = await httpClient(url);

    return {
      data: json.items || json,
      total: json.total || (json.items || json).length,
    };
  },

  getOne: async (resource, params) => {
    const { json } = await httpClient(`${API_URL}/${resource}/${params.id}`);
    return { data: json };
  },

  getMany: async (resource, params) => {
    const results = await Promise.all(
      params.ids.map((id) => httpClient(`${API_URL}/${resource}/${id}`).then(({ json }) => json))
    );
    return { data: results };
  },

  getManyReference: async (resource, params) => {
    const { page, perPage } = params.pagination || { page: 1, perPage: 25 };
    const query: Record<string, string> = {
      page: String(page),
      limit: String(perPage),
      [params.target]: String(params.id),
    };

    const url = `${API_URL}/${resource}?${new URLSearchParams(query).toString()}`;
    const { json } = await httpClient(url);

    return {
      data: json.items || json,
      total: json.total || (json.items || json).length,
    };
  },

  create: async (resource, params) => {
    const { json } = await httpClient(`${API_URL}/${resource}`, {
      method: 'POST',
      body: JSON.stringify(params.data),
    });
    return { data: json };
  },

  update: async (resource, params) => {
    const { json } = await httpClient(`${API_URL}/${resource}/${params.id}`, {
      method: 'PUT',
      body: JSON.stringify(params.data),
    });
    return { data: json };
  },

  updateMany: async (resource, params) => {
    await Promise.all(
      params.ids.map((id) =>
        httpClient(`${API_URL}/${resource}/${id}`, {
          method: 'PUT',
          body: JSON.stringify(params.data),
        })
      )
    );
    return { data: params.ids };
  },

  delete: async (resource, params) => {
    await httpClient(`${API_URL}/${resource}/${params.id}`, {
      method: 'DELETE',
    });
    return { data: params.previousData as any };
  },

  deleteMany: async (resource, params) => {
    await Promise.all(
      params.ids.map((id) =>
        httpClient(`${API_URL}/${resource}/${id}`, {
          method: 'DELETE',
        })
      )
    );
    return { data: params.ids };
  },
};

export default dataProvider;
