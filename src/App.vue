<template>
  <div>
    <AppNavbar v-if="auth.isAuthenticated" />
    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from './stores/auth'
import AppNavbar from './components/AppNavbar.vue'

const auth = useAuthStore()
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #f5f7fa;
  color: #333;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: opacity 0.2s;
}
.btn:hover { opacity: 0.85; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-primary  { background: #4f46e5; color: white; }
.btn-success  { background: #10b981; color: white; }
.btn-danger   { background: #ef4444; color: white; }
.btn-secondary{ background: #6b7280; color: white; }

.card {
  background: white;
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
  margin-bottom: 16px;
}

.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}
.badge-draft       { background: #e5e7eb; color: #374151; }
.badge-discovery   { background: #dbeafe; color: #1d4ed8; }
.badge-execution   { background: #d1fae5; color: #065f46; }
.badge-delivered   { background: #ede9fe; color: #5b21b6; }
.badge-not_started { background: #f3f4f6; color: #6b7280; }
.badge-in_progress { background: #fef3c7; color: #92400e; }
.badge-blocked     { background: #fee2e2; color: #991b1b; }
.badge-done        { background: #d1fae5; color: #065f46; }

.error-msg {
  background: #fee2e2;
  color: #991b1b;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 16px;
  font-size: 14px;
}

.form-group {
  margin-bottom: 16px;
}
.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 6px;
}
.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #4f46e5;
}
</style>