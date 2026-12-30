import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3333'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor para adicionar token automaticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('@VendasApp:token')

    if (token) {
      config.headers.authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor para tratar respostas e erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Evita loop de redirecionamento se já estiver na tela de login
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('@VendasApp:token')
      localStorage.removeItem('@VendasApp:user')
      window.location.href = '/login'
    }

    return Promise.reject(error)
  }
)

// Serviços específicos para cada módulo

// Autenticação
export const authService = {
  login: (email, password) => api.post('/sessions', { email, password }),
  forgotPassword: (email) => api.post('/password/forgot', { email }),
  resetPassword: (token, password) => api.post('/password/reset', { token, password })
}

// Usuários
export const userService = {
  getAll: () => api.get('/users'),
  create: (userData) => api.post('/users', userData),
  update: (id, userData) => {
    const { id: _id, created_at, updated_at, avatar_url, ...data } = userData
    return api.put(`/users/${id}`, data)
  },
  delete: (id) => api.delete(`/users/${id}`)
}

// Produtos
export const productService = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  create: (productData) => api.post('/products', productData),
  update: (id, productData) => {
    const { id: _id, created_at, updated_at, ...data } = productData
    return api.put(`/products/${id}`, data)
  },
  delete: (id) => api.delete(`/products/${id}`)
}

// Clientes
export const customerService = {
  getAll: () => api.get('/customers'),
  getById: (id) => api.get(`/customers/${id}`),
  create: (customerData) => api.post('/customers', customerData),
  update: (id, customerData) => api.put(`/customers/${id}`, customerData),
  delete: (id) => api.delete(`/customers/${id}`)
}

// Pedidos
export const orderService = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (orderData) => api.post('/orders', orderData),
  update: (id, orderData) => api.put(`/orders/${id}`, orderData),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  delete: (id) => api.delete(`/orders/${id}`)
}

export default api