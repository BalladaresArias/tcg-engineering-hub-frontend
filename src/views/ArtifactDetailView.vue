<template>
  <div>
    <div v-if="loading" class="loading">Loading artifact...</div>
    <div v-else-if="error" class="error-msg">{{ error }}</div>
    <div v-else>
      <div class="page-header">
        <div>
          <RouterLink :to="`/projects/${route.params.projectId}`" style="color:#6b7280;font-size:13px">
            ← Back to Project
          </RouterLink>
          <h1 style="margin-top:4px">{{ formatType(artifact.type) }}</h1>
        </div>
        <span :class="`badge badge-${artifact.status}`" style="font-size:14px;padding:6px 14px">
          {{ artifact.status }}
        </span>
      </div>

      <div v-if="gateError" class="error-msg">
        🚫 {{ gateError }}
      </div>

      <div class="card">
        <div class="form-group">
          <label>Status</label>
          <select v-model="form.status">
            <option value="not_started">Not Started</option>
            <option value="in_progress">In Progress</option>
            <option value="blocked">Blocked</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div class="form-group">
          <label>Owner</label>
          <select v-model="form.owner_user_id">
            <option :value="null">No owner</option>
            <option v-for="user in users" :key="user.id" :value="user.id">
              {{ user.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Content (JSON fields)</label>
          <div class="json-hint">
            <strong>Expected fields for {{ formatType(artifact.type) }}:</strong>
            <code>{{ getHint(artifact.type) }}</code>
          </div>
          <textarea v-model="contentText" rows="10"
            placeholder='{"key": "value"}' style="font-family:monospace;font-size:13px" />
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button class="btn btn-secondary" @click="fetchArtifact">Reset</button>
          <button class="btn btn-primary" :disabled="saving" @click="saveArtifact">
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api/axios'

const route    = useRoute()
const artifact = ref({})
const loading  = ref(true)
const saving   = ref(false)
const error    = ref(null)
const gateError= ref(null)
const users    = ref([])
const form     = ref({ status: 'not_started', owner_user_id: null })
const contentText = ref('{}')

const hints = {
  strategic_alignment: `{
  "transformation": "text",
  "supported_decisions": ["decision1"],
  "measurable_success": [{"metric": "m1", "target": "t1"}],
  "out_of_scope": ["item1"]
}`,
  big_picture: `{
  "ecosystem_vision": "text",
  "impacted_domains": ["domain1"],
  "success_definition": "text"
}`,
  domain_breakdown: `{
  "domains": [{"name": "d1", "objective": "obj", "owner_user_id": 1}]
}`,
  module_matrix: `{
  "modules_overview": [{"name": "m1", "domain": "d1", "priority": "high", "phase": 1}]
}`,
  module_engineering: `{
  "notes": "Engineering notes here"
}`,
  system_architecture: `{
  "auth_model": "text",
  "api_style": "REST",
  "data_model_notes": "text",
  "scalability_notes": "text"
}`,
  phase_scope: `{
  "included_modules": [1, 2],
  "excluded_items": ["item1"],
  "acceptance_criteria": ["criteria1"]
}`,
}

function getHint(type) {
  return hints[type] || '{}'
}

async function fetchArtifact() {
  try {
    loading.value = true
    const res = await api.get(`/projects/${route.params.projectId}/artifacts/${route.params.artifactId}`)
    artifact.value        = res.data.data
    form.value.status     = artifact.value.status
    form.value.owner_user_id = artifact.value.owner_user_id
    contentText.value     = JSON.stringify(artifact.value.content_json || {}, null, 2)
  } catch (e) {
    error.value = 'Failed to load artifact'
  } finally {
    loading.value = false
  }
}

async function fetchUsers() {
  try {
    const res = await api.get('/users')
    users.value = res.data.data
  } catch (e) {}
}

async function saveArtifact() {
  try {
    saving.value    = true
    gateError.value = null
    let content = {}
    try {
      content = JSON.parse(contentText.value)
    } catch (e) {
      gateError.value = 'Invalid JSON in content field'
      saving.value = false
      return
    }
    await api.put(`/projects/${route.params.projectId}/artifacts/${route.params.artifactId}`, {
      status:        form.value.status,
      owner_user_id: form.value.owner_user_id,
      content_json:  content,
    })
    await fetchArtifact()
  } catch (e) {
    gateError.value = e.response?.data?.message || 'Failed to save'
  } finally {
    saving.value = false
  }
}

function formatType(type) {
  return type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

onMounted(async () => {
  await fetchArtifact()
  await fetchUsers()
})
</script>

<style scoped>
.page-header {
  display: flex; justify-content: space-between;
  align-items: flex-start; margin-bottom: 24px;
}
.page-header h1 { font-size: 22px; font-weight: 700; }
.loading { text-align: center; padding: 40px; color: #6b7280; }
.json-hint {
  background: #f3f4f6;
  border-radius: 6px;
  padding: 10px 14px;
  margin-bottom: 8px;
  font-size: 12px;
  color: #374151;
}
.json-hint code {
  display: block;
  margin-top: 6px;
  white-space: pre;
  color: #4f46e5;
  font-size: 11px;
}
</style>