import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api/axios'

export const useAuthStore = defineStore('auth', () => {
  const user  = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const token = ref(localStorage.getItem('token') || null)

  const isAuthenticated = computed(() => !!token.value)
  const userRole        = computed(() => user.value?.role || null)

  const can = (roles) => {
    if (!user.value) return false
    return roles.includes(user.value.role)
  }

  async function login(email, password) {
    const response = await api.post('/login', { email, password })
    const data     = response.data.data

    token.value = data.token
    user.value  = data.user

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  async function logout() {
    try {
      await api.post('/logout')
    } finally {
      token.value = null
      user.value  = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }

  return { user, token, isAuthenticated, userRole, can, login, logout }
})