<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <RouterLink to="/projects" class="navbar-brand">
        TCG Engineering Hub
      </RouterLink>
      <div class="navbar-right">
        <span class="navbar-user">
          {{ auth.user?.name }}
          <span class="badge badge-discovery" style="margin-left:8px">
            {{ auth.user?.role }}
          </span>
        </span>
        <button class="btn btn-secondary" @click="handleLogout">
          Logout
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth   = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}
.navbar-inner {
  max-width: 1200px;
  margin: 0 auto;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.navbar-brand {
  font-weight: 700;
  font-size: 18px;
  color: #4f46e5;
  text-decoration: none;
}
.navbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
.navbar-user {
  font-size: 14px;
  color: #374151;
}
</style>