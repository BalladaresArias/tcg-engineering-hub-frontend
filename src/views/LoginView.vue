<template>
  <div class="login-wrap">
    <div class="login-card">
      <h1 class="login-title">TCG Engineering Hub</h1>
      <p class="login-sub">Sign in to your account</p>

      <div v-if="error" class="error-msg">{{ error }}</div>

      <div class="form-group">
        <label>Email</label>
        <input v-model="email" type="email" placeholder="admin@tcg.com" @keyup.enter="handleLogin" />
      </div>

      <div class="form-group">
        <label>Password</label>
        <input v-model="password" type="password" placeholder="password" @keyup.enter="handleLogin" />
      </div>

      <button class="btn btn-primary" style="width:100%" :disabled="loading" @click="handleLogin">
        {{ loading ? 'Signing in...' : 'Sign In' }}
      </button>

      <div class="demo-users">
        <p>Demo users (password: <strong>password</strong>)</p>
        <div class="demo-list">
          <span @click="fillDemo('admin@tcg.com')">admin@tcg.com</span>
          <span @click="fillDemo('pm@tcg.com')">pm@tcg.com</span>
          <span @click="fillDemo('engineer@tcg.com')">engineer@tcg.com</span>
          <span @click="fillDemo('viewer@tcg.com')">viewer@tcg.com</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth     = useAuthStore()
const router   = useRouter()
const email    = ref('')
const password = ref('')
const loading  = ref(false)
const error    = ref(null)

function fillDemo(e) {
  email.value    = e
  password.value = 'password'
}

async function handleLogin() {
  if (!email.value || !password.value) return
  loading.value = true
  error.value   = null
  try {
    await auth.login(email.value, password.value)
    router.push('/projects')
  } catch (e) {
    error.value = e.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}
.login-card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  width: 100%;
  max-width: 420px;
}
.login-title {
  font-size: 24px;
  font-weight: 700;
  color: #4f46e5;
  margin-bottom: 4px;
}
.login-sub {
  color: #6b7280;
  margin-bottom: 28px;
  font-size: 14px;
}
.demo-users {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
  font-size: 13px;
  color: #6b7280;
}
.demo-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}
.demo-list span {
  background: #ede9fe;
  color: #5b21b6;
  padding: 4px 10px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 12px;
}
.demo-list span:hover {
  background: #4f46e5;
  color: white;
}
</style>