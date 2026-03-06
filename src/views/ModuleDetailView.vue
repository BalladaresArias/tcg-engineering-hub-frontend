<template>
  <div>
    <div v-if="loading" class="loading">Loading module...</div>
    <div v-else-if="error" class="error-msg">{{ error }}</div>
    <div v-else>
      <div class="page-header">
        <div>
          <RouterLink :to="`/projects/${route.params.projectId}`" style="color:#6b7280;font-size:13px">
            ← Back to Project
          </RouterLink>
          <h1 style="margin-top:4px">{{ module.name }}</h1>
          <p style="color:#6b7280;font-size:13px">{{ module.domain }}</p>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <span :class="`badge badge-${module.status}`" style="font-size:14px;padding:6px 14px">
            {{ module.status }}
          </span>
          <button
            class="btn btn-success"
            :disabled="!canValidate || validating"
            @click="validateModule"
            :title="!canValidate ? 'Fill required fields first' : 'Validate module'">
            {{ validating ? 'Validating...' : 'Validate Module' }}
          </button>
        </div>
      </div>

      <div v-if="validateError" class="error-msg">🚫 {{ validateError }}</div>
      <div v-if="!canValidate" class="warn-msg">
        ⚠️ To validate: fill Objective, Responsibility, at least 1 Input and 1 Output.
      </div>

      <div class="card">
        <h3 style="margin-bottom:16px;font-size:16px;font-weight:600">Module Fields</h3>

        <div class="form-group">
          <label>Objective *</label>
          <textarea v-model="form.objective" rows="3" placeholder="What does this module do?" />
        </div>

        <div class="form-group">
          <label>Responsibility *</label>
          <input v-model="form.responsibility" placeholder="Who owns this module?" />
        </div>

        <div class="form-group">
          <label>Inputs * (one per line)</label>
          <textarea v-model="inputsText" rows="3" placeholder="input1&#10;input2" />
        </div>

        <div class="form-group">
          <label>Outputs * (one per line)</label>
          <textarea v-model="outputsText" rows="3" placeholder="output1&#10;output2" />
        </div>

        <div class="form-group">
          <label>Logic Rules</label>
          <textarea v-model="form.logic_rules" rows="3" placeholder="Business logic..." />
        </div>

        <div class="form-group">
          <label>Data Structure</label>
          <textarea v-model="form.data_structure" rows="3" placeholder="Data model..." />
        </div>

        <div class="form-group">
          <label>Failure Scenarios</label>
          <textarea v-model="form.failure_scenarios" rows="3" placeholder="What can go wrong?" />
        </div>

        <div class="form-group">
          <label>Audit Trail Requirements</label>
          <textarea v-model="form.audit_trail_requirements" rows="3" placeholder="What to log?" />
        </div>

        <div class="form-group">
          <label>Version Note</label>
          <input v-model="form.version_note" placeholder="v1.0 - initial" />
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
          <button class="btn btn-secondary" @click="fetchModule">Reset</button>
          <button class="btn btn-primary" :disabled="saving" @click="saveModule">
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api/axios'

const route   = useRoute()
const module  = ref({})
const loading = ref(true)
const saving  = ref(false)
const validating   = ref(false)
const error        = ref(null)
const validateError= ref(null)
const inputsText   = ref('')
const outputsText  = ref('')

const form = ref({
  objective: '', responsibility: '', logic_rules: '',
  data_structure: '', failure_scenarios: '',
  audit_trail_requirements: '', version_note: '',
})

const canValidate = computed(() => {
  return form.value.objective?.trim() &&
         form.value.responsibility?.trim() &&
         inputsText.value.trim().split('\n').filter(Boolean).length >= 1 &&
         outputsText.value.trim().split('\n').filter(Boolean).length >= 1
})

async function fetchModule() {
  try {
    loading.value = true
    const res = await api.get(`/projects/${route.params.projectId}/modules/${route.params.moduleId}`)
    module.value = res.data.data
    Object.keys(form.value).forEach(k => { form.value[k] = module.value[k] || '' })
    inputsText.value  = (module.value.inputs  || []).join('\n')
    outputsText.value = (module.value.outputs || []).join('\n')
  } catch (e) {
    error.value = 'Failed to load module'
  } finally {
    loading.value = false
  }
}

async function saveModule() {
  try {
    saving.value = true
    validateError.value = null
    await api.put(`/projects/${route.params.projectId}/modules/${route.params.moduleId}`, {
      ...form.value,
      inputs:  inputsText.value.trim().split('\n').filter(Boolean),
      outputs: outputsText.value.trim().split('\n').filter(Boolean),
    })
    await fetchModule()
  } catch (e) {
    validateError.value = e.response?.data?.message || 'Failed to save'
  } finally {
    saving.value = false
  }
}

async function validateModule() {
  try {
    validating.value    = true
    validateError.value = null
    await saveModule()
    await api.post(`/projects/${route.params.projectId}/modules/${route.params.moduleId}/validate`)
    await fetchModule()
  } catch (e) {
    validateError.value = e.response?.data?.message || 'Validation failed'
  } finally {
    validating.value = false
  }
}

onMounted(fetchModule)
</script>

<style scoped>
.page-header {
  display: flex; justify-content: space-between;
  align-items: flex-start; margin-bottom: 24px;
}
.page-header h1 { font-size: 22px; font-weight: 700; }
.loading { text-align: center; padding: 40px; color: #6b7280; }
.warn-msg {
  background: #fef3c7; color: #92400e;
  padding: 12px 16px; border-radius: 6px;
  margin-bottom: 16px; font-size: 14px;
}
</style>