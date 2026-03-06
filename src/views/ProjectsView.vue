<template>
  <div>
    <div class="page-header">
      <h1>Projects</h1>
      <button v-if="auth.can(['admin', 'pm'])" class="btn btn-primary" @click="showModal = true">
        + New Project
      </button>
    </div>

    <div v-if="loading" class="loading">Loading projects...</div>
    <div v-else-if="error" class="error-msg">{{ error }}</div>

    <div v-else>
      <div v-if="projects.length === 0" class="card" style="text-align:center;color:#6b7280">
        No projects yet. Create your first project.
      </div>
      <div v-for="project in projects" :key="project.id" class="card project-card"
           @click="router.push(`/projects/${project.id}`)">
        <div class="project-card-header">
          <div>
            <h3>{{ project.name }}</h3>
            <p class="client-name">{{ project.client_name }}</p>
          </div>
          <span :class="`badge badge-${project.status}`">{{ project.status }}</span>
        </div>
        <div class="project-meta">
          <span>{{ project.artifacts?.length || 0 }} artifacts</span>
          <span>Created by {{ project.creator?.name }}</span>
        </div>
      </div>
    </div>

    <!-- Modal crear proyecto -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal">
        <h2>New Project</h2>
        <div v-if="formError" class="error-msg">{{ formError }}</div>
        <div class="form-group">
          <label>Project Name</label>
          <input v-model="form.name" placeholder="My Project" />
        </div>
        <div class="form-group">
          <label>Client Name</label>
          <input v-model="form.client_name" placeholder="Client Corp" />
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showModal = false">Cancel</button>
          <button class="btn btn-primary" :disabled="creating" @click="createProject">
            {{ creating ? 'Creating...' : 'Create Project' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../api/axios'

const auth     = useAuthStore()
const router   = useRouter()
const projects = ref([])
const loading  = ref(true)
const error    = ref(null)
const showModal = ref(false)
const creating  = ref(false)
const formError = ref(null)
const form = ref({ name: '', client_name: '' })

async function fetchProjects() {
  try {
    loading.value = true
    const res = await api.get('/projects')
    projects.value = res.data.data.data || res.data.data
  } catch (e) {
    error.value = 'Failed to load projects'
  } finally {
    loading.value = false
  }
}

async function createProject() {
  if (!form.value.name || !form.value.client_name) {
    formError.value = 'All fields are required'
    return
  }
  try {
    creating.value  = true
    formError.value = null
    await api.post('/projects', form.value)
    showModal.value = false
    form.value = { name: '', client_name: '' }
    await fetchProjects()
  } catch (e) {
    formError.value = e.response?.data?.message || 'Failed to create project'
  } finally {
    creating.value = false
  }
}

onMounted(fetchProjects)
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.page-header h1 { font-size: 24px; font-weight: 700; }
.project-card { cursor: pointer; transition: box-shadow 0.2s; }
.project-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.project-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}
.project-card-header h3 { font-size: 16px; font-weight: 600; }
.client-name { color: #6b7280; font-size: 13px; margin-top: 2px; }
.project-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #9ca3af;
}
.loading { text-align: center; padding: 40px; color: #6b7280; }
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center;
  z-index: 200;
}
.modal {
  background: white;
  padding: 32px;
  border-radius: 12px;
  width: 100%;
  max-width: 460px;
}
.modal h2 { margin-bottom: 20px; font-size: 18px; font-weight: 700; }
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
}
</style>