const API_BASE_URL = import.meta.env.VITE_API_URL;

const parseApiResponse = async (response) => {
  let payload;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.message || 'Error en la solicitud';
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
};

const buildQuery = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value);
    }
  });
  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
};

export const authApi = {
  async register({ email, password, nombre, carrera, pais, fecha_nacimiento, institucion_id }) {
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: normalizedEmail, password, nombre, carrera, pais, fecha_nacimiento, institucion_id }),
    });

    return parseApiResponse(response);
  },

  async login({ email, password }) {
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: normalizedEmail, password }),
    });

    return parseApiResponse(response);
  },

  async getProfile(token) {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return parseApiResponse(response);
  },

  async updateProfile(data, token) {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },

  // 👇 AÑADE ESTE NUEVO MÉTODO 👇
  async verifyEmail(token) {
    const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });
    return parseApiResponse(response);
  },
};

export const usersApi = {
  async getById(id) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`);
    return parseApiResponse(response);
  },
  async getPublications(id) {
    const response = await fetch(`${API_BASE_URL}/users/${id}/publications`);
    return parseApiResponse(response);
  },
  async getReviews(id) {
    const response = await fetch(`${API_BASE_URL}/users/${id}/reviews`);
    return parseApiResponse(response);
  },
  async getActivity(id) {
    const response = await fetch(`${API_BASE_URL}/users/${id}/activity`);
    return parseApiResponse(response);
  },
  async getTopTutors() {
    const response = await fetch(`${API_BASE_URL}/users/top`);
    return parseApiResponse(response);
  },
};

export const servicesApi = {
  async list(params = {}) {
    const response = await fetch(`${API_BASE_URL}/services${buildQuery(params)}`);
    return parseApiResponse(response);
  },

  async get(id) {
    const response = await fetch(`${API_BASE_URL}/services/${id}`);
    return parseApiResponse(response);
  },

  async create(data, token) {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },

  // NUEVO: Método para actualizar servicio
  async update(id, data, token) {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'PUT', // o PATCH, dependiendo de tu backend
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },

  // NUEVO: Método para eliminar servicio
  async delete(id) {
    const token = localStorage.getItem('token'); // Rescatamos el token automáticamente
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return parseApiResponse(response);
  },
};

export const productsApi = {
  async list(params = {}) {
    const response = await fetch(`${API_BASE_URL}/products${buildQuery(params)}`);
    return parseApiResponse(response);
  },

  async get(id) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    return parseApiResponse(response);
  },

  async create(data, token) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },

  // NUEVO: Método para actualizar producto
  async update(id, data, token) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT', // o PATCH, dependiendo de tu backend
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },

  // NUEVO: Método para eliminar producto
  async delete(id) {
    const token = localStorage.getItem('token'); // Rescatamos el token automáticamente
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return parseApiResponse(response);
  },
};

export const savedApi = {
  async save(publicacionId, token) {
    const response = await fetch(`${API_BASE_URL}/saved`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ publicacionId }),
    });
    return parseApiResponse(response);
  },

  async list(token) {
    const response = await fetch(`${API_BASE_URL}/saved`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },

  async remove(publicacionId, token) {
    const response = await fetch(`${API_BASE_URL}/saved/${publicacionId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },
};

export const messagesApi = {
  async listConversations(token) {
    const response = await fetch(`${API_BASE_URL}/messages/conversations`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return parseApiResponse(response);
  },

  async openConversation(publicacionId, contenidoInicial, token) {
    const response = await fetch(`${API_BASE_URL}/messages/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ publicacionId, contenidoInicial }),
    });
    return parseApiResponse(response);
  },

  async getConversationMessages(conversationId, token) {
    const response = await fetch(`${API_BASE_URL}/messages/conversations/${conversationId}/messages`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return parseApiResponse(response);
  },

  async sendToConversation(conversationId, contenido, token) {
    const response = await fetch(`${API_BASE_URL}/messages/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ contenido }),
    });
    return parseApiResponse(response);
  },

  async leaveConversation(conversationId, token) {
    const response = await fetch(`${API_BASE_URL}/messages/conversations/${conversationId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return parseApiResponse(response);
  },

  async reportConversation(conversationId, motivo, token) {
    const response = await fetch(`${API_BASE_URL}/messages/conversations/${conversationId}/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ motivo }),
    });
    return parseApiResponse(response);
  },
};

export const reviewsApi = {
  async list(publicacionId, token) {
    const url = `${API_BASE_URL}/reviews${publicacionId ? `?publicacionId=${publicacionId}` : ''}`;
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return parseApiResponse(response);
  },

  async create(data, token) {
    const response = await fetch(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },

  async update(id, data, token) {
    const response = await fetch(`${API_BASE_URL}/reviews/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },
};

// ... Todo el código previo de api.js se mantiene igual

export const adminApi = {
  async listUsers(token) {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },

  async updateUserStatus(id, estado_usuario, token) {
    const response = await fetch(`${API_BASE_URL}/admin/users/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ estado_usuario }),
    });
    return parseApiResponse(response);
  },

  // NUEVO: Editar un usuario
  async updateUser(id, data, token) {
    const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return parseApiResponse(response);
  },

  // NUEVO: Eliminar un usuario
  async deleteUser(id, token) {
    const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },

  async listPublications(token) {
    const response = await fetch(`${API_BASE_URL}/admin/publications`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },

  async updatePublicationStatus(id, estado, token) {
    const response = await fetch(`${API_BASE_URL}/admin/publications/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ estado }),
    });
    return parseApiResponse(response);
  },

  async updatePublicationFeatured(id, payload, token) {
    const response = await fetch(`${API_BASE_URL}/admin/publications/${id}/featured`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseApiResponse(response);
  },

  // NUEVO: Eliminar publicación
  async deletePublication(id, token) {
    const response = await fetch(`${API_BASE_URL}/admin/publications/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },

  async listReports(token) {
    const response = await fetch(`${API_BASE_URL}/admin/reports`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },

  async getReport(id, token) {
    const response = await fetch(`${API_BASE_URL}/admin/reports/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseApiResponse(response);
  },
};
// Añade esto al final de tu src/services/api.js
export const uploadApi = {
  async uploadImage(file, token) {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        // ATENCIÓN: NO se debe enviar 'Content-Type' aquí, fetch lo calcula automáticamente para FormData
      },
      body: formData,
    });

    const data = await parseApiResponse(response);

    // Construimos la URL absoluta dependiendo de si estás en local o producción
    let domain = '';
    if (API_BASE_URL.startsWith('http')) {
      const urlObj = new URL(API_BASE_URL);
      domain = urlObj.origin; // Extrae el 'http://localhost:5000' o 'https://infcee.cl'
    }

    return { url: domain + data.url };
  }
};