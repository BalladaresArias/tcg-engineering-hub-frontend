<template>
  <div>
    <div v-if="loading" class="loading">Loading project...</div>
    <div v-else-if="error" class="error-msg">{{ error }}</div>
    <div v-else>

      <!-- Header -->
      <div class="page-header">
        <div>
          <RouterLink to="/projects" style="color:#6b7280;font-size:13px">← Back to Projects</RouterLink>
          <h1 style="margin-top:4px">{{ project.name }}</h1>
          <p style="color:#6b7280;font-size:14px">{{ project.client_name }}</p>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <span :class="`badge badge-${project.status}`" style="font-size:14px;padding:6px 14px">
            {{ project.status }}
          </span>
          <select v-if="auth.can(['admin','pm'])" class="status-select" @change="updateStatus($event.target.value)">
            <option value="">Change status...</option>
            <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
      </div>

      <div v-if="statusError" class="error-msg">{{ statusError }}</div>

      <!-- Tabs -->
      <div class="tabs">
        <button :class="['tab', activeTab === 'artifacts' ? 'tab-active' : '']" @click="activeTab = 'artifacts'">
          Artifacts ({{ project.artifacts?.length || 0 }})
        </button>
        <button :class="['tab', activeTab === 'modules' ? 'tab-active' : '']" @click="activeTab = 'modules'">
          Modules ({{ modules.length }})
        </button>
        <button :class="['tab', activeTab === 'audit' ? 'tab-active' : '']" @click="activeTab = 'audit'">
          Audit Timeline
        </button>
      </div>

      <!-- Artifacts Tab -->
      <div v-if="activeTab === 'artifacts'">
        <div v-for="artifact in project.artifacts" :key="artifact.id" class="card artifact-row">
            <div class="artifact-info">
            <div>
                <p class="artifact-type">{{ formatType(artifact.type) }}</p>
                <p class="artifact-owner">{{ artifact.owner?.name || 'No owner' }}</p>
                <!-- Blocking reason visible en la lista -->
                <p v-if="artifact.blocking_reason" class="blocking-reason">
                🚫 {{ artifact.blocking_reason }}
                </p>
            </div>
            <div style="display:flex;align-items:center;gap:12px">
                <span :class="`badge badge-${artifact.status}`">{{ artifact.status }}</span>
                <RouterLink
                v-if="auth.can(['admin','pm'])"
                :to="`/projects/${project.id}/artifacts/${artifact.id}`"
                class="btn btn-secondary"
                style="font-size:12px;padding:5px 12px;text-decoration:none">
                Edit
                </RouterLink>
            </div>
            </div>
        </div>
      </div>

      <!-- Modules Tab -->
      <div v-if="activeTab === 'modules'">
        <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
          <button v-if="auth.can(['admin','pm'])" class="btn btn-primary" @click="showModuleModal = true">
            + New Module
          </button>
        </div>
        <div v-if="modules.length === 0" class="card" style="text-align:center;color:#6b7280">
          No modules yet.
        </div>
        <div v-for="mod in modules" :key="mod.id" class="card artifact-row">
          <div class="artifact-info">
            <div>
              <p class="artifact-type">{{ mod.name }}</p>
              <p class="artifact-owner">{{ mod.domain }}</p>
            </div>
            <div style="display:flex;align-items:center;gap:12px">
              <span :class="`badge badge-${mod.status}`">{{ mod.status }}</span>
              <RouterLink
                :to="`/projects/${project.id}/modules/${mod.id}`"
                class="btn btn-secondary"
                style="font-size:12px;padding:5px 12px;text-decoration:none">
                Edit
              </RouterLink>
            </div>
          </div>
        </div>
      </div>

      <!-- Audit Tab -->
      <div v-if="activeTab === 'audit'">
        <div v-if="auditLoading" class="loading">Loading audit...</div>
        <div v-else-if="auditEvents.length === 0" class="card" style="text-align:center;color:#6b7280">
          No audit events yet.
        </div>
        <div v-else class="timeline">
          <div v-for="event in auditEvents" :key="event.id" class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <p class="timeline-action">
                <strong>{{ event.actor?.name }}</strong>
                {{ event.action }} {{ event.entity_type }} #{{ event.entity_id }}
              </p>
              <p class="timeline-date">{{ formatDate(event.created_at) }}</p>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Modal nuevo módulo -->
    <div v-if="showModuleModal" class="modal-overlay" @click.self="showModuleModal = false">
      <div class="modal">
        <h2>New Module</h2>
        <div v-if="moduleError" class="error-msg">{{ moduleError }}</div>
        <div class="form-group">
          <label>Name</label>
          <input v-model="moduleForm.name" placeholder="Module name" />
        </div>
        <div class="form-group">
          <label>Domain</label>
          <input v-model="moduleForm.domain" placeholder="Domain" />
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showModuleModal = false">Cancel</button>
          <button class="btn btn-primary" :disabled="creatingModule" @click="createModule">
            {{ creatingModule ? 'Creating...' : 'Create' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../api/axios'

const route   = useRoute()
const auth    = useAuthStore()
const project = ref({})
const modules = ref([])
const auditEvents = ref([])
const loading     = ref(true)
const auditLoading= ref(false)
const error       = ref(null)
const statusError = ref(null)
const activeTab   = ref('artifacts')
const showModuleModal = ref(false)
const creatingModule  = ref(false)
const moduleError     = ref(null)
const moduleForm = ref({ name: '', domain: '' })

const statuses = ['draft', 'discovery', 'execution', 'delivered']

async function fetchProject() {
  try {
    loading.value = true
    const [projectRes, artifactsRes] = await Promise.all([
      api.get(`/projects/${route.params.id}`),
      api.get(`/projects/${route.params.id}/artifacts`)
    ])
    project.value = projectRes.data.data
    // Reemplazar artifacts con los que tienen blocking_reason
    project.value.artifacts = artifactsRes.data.data
  } catch (e) {
    error.value = 'Failed to load project'
  } finally {
    loading.value = false
  }
}

async function fetchModules() {
  try {
    const res = await api.get(`/projects/${route.params.id}/modules`)
    modules.value = res.data.data.data || res.data.data
  } catch (e) {}
}

async function fetchAudit() {
  try {
    auditLoading.value = true
    const res = await api.get(`/projects/${route.params.id}/audit`)
    auditEvents.value = res.data.data.data || res.data.data
  } catch (e) {} finally {
    auditLoading.value = false
  }
}

async function updateStatus(status) {
  if (!status) return
  try {
    statusError.value = null
    await api.put(`/projects/${route.params.id}`, { status })
    await fetchProject()
  } catch (e) {
    statusError.value = e.response?.data?.message || 'Cannot change status'
  }
}

async function createModule() {
  if (!moduleForm.value.name || !moduleForm.value.domain) {
    moduleError.value = 'Name and domain are required'
    return
  }
  try {
    creatingModule.value = true
    moduleError.value    = null
    await api.post(`/projects/${route.params.id}/modules`, moduleForm.value)
    showModuleModal.value = false
    moduleForm.value = { name: '', domain: '' }
    await fetchModules()
  } catch (e) {
    moduleError.value = e.response?.data?.message || 'Failed to create module'
  } finally {
    creatingModule.value = false
  }
}

watch(activeTab, (tab) => {
  if (tab === 'audit') fetchAudit()
})

function formatType(type) {
  return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

function formatDate(date) {
  return new Date(date).toLocaleString()
}

onMounted(async () => {
  await fetchProject()
  await fetchModules()
})
</script>

<style scoped>
.page-header {
  display: flex; justify-content: space-between;
  align-items: flex-start; margin-bottom: 24px;
}
.blocking-reason {
  color: #991b1b;
  font-size: 12px;
  margin-top: 4px;
  background: #fee2e2;
  padding: 3px 8px;
  border-radius: 4px;
  display: inline-block;
}
.page-header h1 { font-size: 22px; font-weight: 700; }
.status-select {
  padding: 7px 12px; border: 1px solid #d1d5db;
  border-radius: 6px; font-size: 13px; cursor: pointer;
}
.tabs { display: flex; gap: 4px; margin-bottom: 20px; border-bottom: 2px solid #e5e7eb; }
.tab {
  padding: 10px 20px; border: none; background: none;
  cursor: pointer; font-size: 14px; color: #6b7280;
  border-bottom: 2px solid transparent; margin-bottom: -2px;
}
.tab-active { color: #4f46e5; border-bottom-color: #4f46e5; font-weight: 600; }
.artifact-row { padding: 16px 20px; }
.artifact-info { display: flex; justify-content: space-between; align-items: center; }
.artifact-type { font-weight: 600; font-size: 14px; }
.artifact-owner { color: #6b7280; font-size: 12px; margin-top: 2px; }
.loading { text-align: center; padding: 40px; color: #6b7280; }
.timeline { display: flex; flex-direction: column; gap: 0; }
.timeline-item { display: flex; gap: 16px; padding: 12px 0; border-bottom: 1px solid #f3f4f6; }
.timeline-dot { width: 10px; height: 10px; border-radius: 50%; background: #4f46e5; margin-top: 5px; flex-shrink: 0; }
.timeline-action { font-size: 14px; }
.timeline-date { font-size: 12px; color: #9ca3af; margin-top: 2px; }
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center; z-index: 200;
}
.modal { background: white; padding: 32px; border-radius: 12px; width: 100%; max-width: 460px; }
.modal h2 { margin-bottom: 20px; font-size: 18px; font-weight: 700; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 24px; }
</style>