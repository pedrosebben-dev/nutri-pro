<template>
  <div>
    <!-- Breadcrumbs -->
    <nav class="breadcrumbs">
      <NuxtLink to="/dashboard">Dashboard</NuxtLink>
      <i class="pi pi-chevron-right"></i>
      <NuxtLink to="/dashboard/patients">Pacientes</NuxtLink>
      <i class="pi pi-chevron-right"></i>
      <span class="text-neutral-600 font-medium truncate max-w-xs">{{ patient?.name || '...' }}</span>
    </nav>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="h-36 bg-white rounded-xl border border-neutral-100 animate-pulse"></div>
      <div class="h-24 bg-white rounded-xl border border-neutral-100 animate-pulse"></div>
      <div class="h-64 bg-white rounded-xl border border-neutral-100 animate-pulse"></div>
    </div>

    <div v-else-if="patient">
      <!-- Patient header card -->
      <div class="card mb-5">
        <div class="flex flex-col sm:flex-row sm:items-start gap-5">
          <!-- Avatar with upload -->
          <div class="relative flex-shrink-0 group self-start">
            <div class="w-20 h-20 rounded-2xl overflow-hidden ring-4 ring-white shadow-md">
              <img
                v-if="patient.photoUrl"
                :src="patient.photoUrl"
                :alt="patient.name"
                class="w-full h-full object-cover"
              />
              <div
                v-else
                class="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
                :style="{ background: avatarGradient(patient.name) }"
              >
                {{ patient.name[0].toUpperCase() }}
              </div>
            </div>
            <!-- Upload overlay -->
            <label
              class="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              :title="'Alterar foto'"
            >
              <i class="pi pi-camera text-white" style="font-size:1rem"></i>
              <input type="file" accept="image/*" class="hidden" @change="uploadPhoto" :disabled="uploadingPhoto" />
            </label>
            <div
              v-if="uploadingPhoto"
              class="absolute inset-0 rounded-2xl bg-black/60 flex items-center justify-center"
            >
              <span class="spinner w-5 h-5"></span>
            </div>
          </div>

          <!-- Patient info -->
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div>
                <h1 class="text-xl font-bold text-neutral-900">{{ patient.name }}</h1>
                <div class="flex flex-wrap items-center gap-3 mt-1">
                  <span v-if="patient.email" class="text-sm text-neutral-400 flex items-center gap-1">
                    <i class="pi pi-envelope" style="font-size:0.75rem"></i>
                    {{ patient.email }}
                  </span>
                  <span v-if="patient.phone" class="text-sm text-neutral-400 flex items-center gap-1">
                    <i class="pi pi-phone" style="font-size:0.75rem"></i>
                    {{ patient.phone }}
                  </span>
                </div>
              </div>
              <div class="flex gap-2">
                <button @click="showEditModal = true" class="btn-secondary btn-sm">
                  <i class="pi pi-pencil" style="font-size:0.75rem"></i>
                  Editar
                </button>
                <button @click="confirmDelete" class="btn-danger btn-sm">
                  <i class="pi pi-trash" style="font-size:0.75rem"></i>
                  Excluir
                </button>
              </div>
            </div>

            <!-- Stats grid -->
            <div class="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-4 pt-4 border-t border-neutral-100">
              <div v-for="info in patientInfo" :key="info.label" class="text-center min-w-0">
                <!-- Valores longos (ex.: "Emagrecimento") transbordavam no mobile -->
                <div class="text-sm sm:text-lg font-bold text-neutral-900 truncate" :title="String(info.value)">
                  {{ info.value }}
                </div>
                <div class="text-[11px] text-neutral-400 mt-0.5 truncate">{{ info.label }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tags -->
        <div v-if="patient.restrictions?.length || patient.pathologies?.length" class="flex flex-wrap gap-2 mt-4 pt-4 border-t border-neutral-100">
          <span
            v-for="r in patient.restrictions" :key="r"
            class="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full px-3 py-1"
          >
            <i class="pi pi-exclamation-triangle mr-1" style="font-size:0.65rem"></i>{{ r }}
          </span>
          <span
            v-for="p in patient.pathologies" :key="p"
            class="text-xs bg-red-50 text-red-700 border border-red-200 rounded-full px-3 py-1"
          >
            <i class="pi pi-heart mr-1" style="font-size:0.65rem"></i>{{ p }}
          </span>
        </div>

        <div v-if="patient.notes" class="mt-4 text-sm text-neutral-500 bg-neutral-50 rounded-xl px-4 py-3 border border-neutral-100">
          <i class="pi pi-file-edit text-neutral-400 mr-1.5" style="font-size:0.8rem"></i>
          {{ patient.notes }}
        </div>
      </div>

      <!-- Consentimento LGPD -->
      <div
        v-if="!patient.consentAt"
        class="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
      >
        <p class="text-sm text-amber-800">
          <i class="pi pi-shield mr-1.5"></i>
          Consentimento não registrado. Dados de saúde são sensíveis (LGPD).
        </p>
        <button @click="registerConsent" class="btn-secondary btn-sm" :disabled="savingConsent">
          <span v-if="savingConsent" class="spinner w-3 h-3"></span>
          <i v-else class="pi pi-check" style="font-size:0.7rem"></i>
          Registrar consentimento
        </button>
      </div>
      <p v-else class="mb-5 text-xs text-neutral-400">
        <i class="pi pi-shield text-primary-500 mr-1"></i>
        Consentimento registrado em {{ new Date(patient.consentAt).toLocaleDateString('pt-BR') }}
      </p>

      <!-- Evolução / medidas -->
      <div class="mb-5">
        <MeasurementHistory :patient-id="patientId" @changed="fetchPatient" />
      </div>

      <!-- Generate diet -->
      <div class="card mb-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-neutral-900">
            <i class="pi pi-bolt text-primary-500 mr-1.5" style="font-size:0.9rem"></i>
            Gerar Nova Dieta com IA
          </h2>
        </div>
        <div class="flex flex-col sm:flex-row gap-3">
          <input
            v-model="dietTitle"
            class="input flex-1"
            placeholder="Título do plano (ex: Plano de Emagrecimento)"
          />
          <input v-model="validUntil" type="date" class="input sm:w-44" />
          <button
            @click="generateDiet"
            class="btn-primary whitespace-nowrap"
            :disabled="generating"
          >
            <span v-if="generating" class="spinner w-4 h-4"></span>
            <i v-else class="pi pi-sparkles"></i>
            {{ generating ? 'Gerando...' : 'Gerar com IA' }}
          </button>
        </div>
        <p v-if="generating" class="text-xs text-neutral-400 mt-2 animate-pulse">
          <i class="pi pi-spin pi-spinner mr-1"></i>
          Criando um plano personalizado para {{ patient.name }}. Isso pode levar até 30 segundos...
        </p>
        <div v-if="generateError" class="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2.5 border border-red-100">
          <i class="pi pi-times-circle mr-1.5"></i>{{ generateError }}
        </div>

        <!-- Opção manual -->
        <div class="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between">
          <p class="text-xs text-neutral-400">Prefere montar você mesmo? Gera o mesmo PDF.</p>
          <button @click="showDietManual = true" class="btn-secondary btn-sm">
            <i class="pi pi-pencil" style="font-size:0.7rem"></i>
            Preencher manualmente
          </button>
        </div>
      </div>

      <!-- Generate workout -->
      <div class="card mb-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-neutral-900">
            <i class="pi pi-bolt text-primary-500 mr-1.5" style="font-size:0.9rem"></i>
            Gerar Novo Treino com IA
          </h2>
        </div>
        <div class="flex flex-col sm:flex-row gap-3">
          <input
            v-model="workoutTitle"
            class="input flex-1"
            placeholder="Título do treino (ex: Hipertrofia ABC)"
          />
          <select v-model.number="workoutDays" class="select sm:w-40">
            <option v-for="d in 7" :key="d" :value="d">{{ d }} {{ d === 1 ? 'dia' : 'dias' }}/semana</option>
          </select>
          <button
            @click="generateWorkout"
            class="btn-primary whitespace-nowrap"
            :disabled="generatingWorkout"
          >
            <span v-if="generatingWorkout" class="spinner w-4 h-4"></span>
            <i v-else class="pi pi-sparkles"></i>
            {{ generatingWorkout ? 'Gerando...' : 'Gerar com IA' }}
          </button>
        </div>
        <p v-if="generatingWorkout" class="text-xs text-neutral-400 mt-2 animate-pulse">
          <i class="pi pi-spin pi-spinner mr-1"></i>
          Montando um treino de {{ workoutDays }} {{ workoutDays === 1 ? 'dia' : 'dias' }}/semana para {{ patient.name }}...
        </p>
        <div v-if="workoutError" class="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2.5 border border-red-100">
          <i class="pi pi-times-circle mr-1.5"></i>{{ workoutError }}
        </div>

        <!-- Opção manual -->
        <div class="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between">
          <p class="text-xs text-neutral-400">Prefere montar você mesmo? Gera o mesmo PDF.</p>
          <button @click="showWorkoutManual = true" class="btn-secondary btn-sm">
            <i class="pi pi-pencil" style="font-size:0.7rem"></i>
            Preencher manualmente
          </button>
        </div>
      </div>

      <!-- Diet history -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-neutral-900">
            Histórico de Planos
            <span class="ml-2 text-sm font-normal text-neutral-400">({{ patient.diets.length }})</span>
          </h2>
        </div>

        <div v-if="patient.diets.length === 0" class="text-center py-10">
          <div class="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto mb-3">
            <i class="pi pi-clipboard text-neutral-300" style="font-size:1.1rem"></i>
          </div>
          <p class="text-sm text-neutral-400">Nenhum plano criado ainda. Use o gerador acima!</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="diet in patient.diets"
            :key="diet.id"
            class="flex items-center gap-4 p-4 border border-neutral-100 rounded-xl hover:border-primary-200 hover:bg-primary-50/30 transition-all group"
          >
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors">{{ diet.title }}</div>
              <div class="text-xs text-neutral-400 mt-1 flex flex-wrap gap-3">
                <span>
                  <i class="pi pi-calendar mr-1" style="font-size:0.65rem"></i>
                  {{ new Date(diet.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) }}
                </span>
                <span v-if="diet.kcalTarget">
                  <i class="pi pi-bolt mr-1" style="font-size:0.65rem"></i>
                  {{ diet.kcalTarget }} kcal/dia
                </span>
                <span v-if="diet.validUntil" :class="isExpiring(diet.validUntil) ? 'text-red-500' : ''">
                  <i class="pi pi-clock mr-1" style="font-size:0.65rem"></i>
                  Válido até {{ new Date(diet.validUntil).toLocaleDateString('pt-BR') }}
                  <span v-if="isExpiring(diet.validUntil)" class="text-red-500 font-medium"> (expirando!)</span>
                </span>
                <span v-if="diet.lastSentAt" class="text-primary-600">
                  <i class="pi pi-send mr-1" style="font-size:0.65rem"></i>
                  Enviado {{ new Date(diet.lastSentAt).toLocaleDateString('pt-BR') }}
                </span>
              </div>
            </div>
            <div class="flex gap-2 flex-shrink-0">
              <NuxtLink :to="`/dashboard/diets/${diet.id}`" class="btn-secondary btn-sm">
                <i class="pi pi-eye" style="font-size:0.7rem"></i>
                Ver
              </NuxtLink>
              <button @click="duplicateDiet(diet.id)" class="btn-secondary btn-sm" title="Duplicar plano">
                <i class="pi pi-copy" style="font-size:0.7rem"></i>
              </button>
              <button @click="downloadPdf(diet.id, diet.title)" class="btn-primary btn-sm">
                <i class="pi pi-download" style="font-size:0.7rem"></i>
                PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Workout history -->
      <div class="card mt-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-neutral-900">
            Histórico de Treinos
            <span class="ml-2 text-sm font-normal text-neutral-400">({{ patient.workouts.length }})</span>
          </h2>
        </div>

        <div v-if="patient.workouts.length === 0" class="text-center py-10">
          <div class="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto mb-3">
            <i class="pi pi-bolt text-neutral-300" style="font-size:1.1rem"></i>
          </div>
          <p class="text-sm text-neutral-400">Nenhum treino criado ainda. Use o gerador acima!</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="workout in patient.workouts"
            :key="workout.id"
            class="flex items-center gap-4 p-4 border border-neutral-100 rounded-xl hover:border-primary-200 hover:bg-primary-50/30 transition-all group"
          >
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors">{{ workout.title }}</div>
              <div class="text-xs text-neutral-400 mt-1 flex flex-wrap gap-3">
                <span>
                  <i class="pi pi-calendar mr-1" style="font-size:0.65rem"></i>
                  {{ new Date(workout.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) }}
                </span>
                <span v-if="workout.daysPerWeek">
                  <i class="pi pi-bolt mr-1" style="font-size:0.65rem"></i>
                  {{ workout.daysPerWeek }} {{ workout.daysPerWeek === 1 ? 'dia' : 'dias' }}/semana
                </span>
                <span v-if="workout.validUntil" :class="isExpiring(workout.validUntil) ? 'text-red-500' : ''">
                  <i class="pi pi-clock mr-1" style="font-size:0.65rem"></i>
                  Válido até {{ new Date(workout.validUntil).toLocaleDateString('pt-BR') }}
                  <span v-if="isExpiring(workout.validUntil)" class="text-red-500 font-medium"> (expirando!)</span>
                </span>
                <span v-if="workout.lastSentAt" class="text-primary-600">
                  <i class="pi pi-send mr-1" style="font-size:0.65rem"></i>
                  Enviado {{ new Date(workout.lastSentAt).toLocaleDateString('pt-BR') }}
                </span>
              </div>
            </div>
            <div class="flex gap-2 flex-shrink-0">
              <NuxtLink :to="`/dashboard/workouts/${workout.id}`" class="btn-secondary btn-sm">
                <i class="pi pi-eye" style="font-size:0.7rem"></i>
                Ver
              </NuxtLink>
              <button @click="duplicateWorkout(workout.id)" class="btn-secondary btn-sm" title="Duplicar treino">
                <i class="pi pi-copy" style="font-size:0.7rem"></i>
              </button>
              <button @click="downloadWorkoutPdf(workout.id, workout.title)" class="btn-primary btn-sm">
                <i class="pi pi-download" style="font-size:0.7rem"></i>
                PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Manual diet modal -->
    <DietManualModal
      v-if="showDietManual && patient"
      :patient-id="patientId"
      :patient-name="patient.name"
      @close="showDietManual = false"
      @saved="onManualSaved('diet')"
    />

    <!-- Manual workout modal -->
    <WorkoutManualModal
      v-if="showWorkoutManual && patient"
      :patient-id="patientId"
      :patient-name="patient.name"
      @close="showWorkoutManual = false"
      @saved="onManualSaved('workout')"
    />

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" @click.self="showEditModal = false">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b border-neutral-100 sticky top-0 bg-white z-10 rounded-t-2xl">
          <h3 class="text-lg font-bold">Editar Paciente</h3>
          <button @click="showEditModal = false" class="btn-ghost btn-sm !px-2">
            <i class="pi pi-times"></i>
          </button>
        </div>
        <div class="p-6">
          <PatientForm
            :initial="patient"
            :loading="editLoading"
            :error="editError"
            @submit="handleEdit"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'default' })
const { apiFetch } = useAuth()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const { confirm } = useConfirm()
const refreshSidebar = inject<(() => void) | undefined>('refreshSidebar', undefined)
const savingConsent = ref(false)

const patientId = route.params.id as string
const loading = ref(true)
const generating = ref(false)
const generateError = ref('')
const dietTitle = ref('')
const validUntil = ref('')
const showEditModal = ref(false)
const editLoading = ref(false)
const editError = ref('')
const uploadingPhoto = ref(false)

// Treino
const generatingWorkout = ref(false)
const workoutError = ref('')
const workoutTitle = ref('')
const workoutDays = ref(3)

// Modais manuais
const showDietManual = ref(false)
const showWorkoutManual = ref(false)

interface Diet {
  id: string
  title: string
  kcalTarget?: number
  validUntil?: string
  createdAt: string
  lastSentAt?: string | null
}

interface Workout {
  id: string
  title: string
  daysPerWeek?: number
  validUntil?: string
  createdAt: string
  lastSentAt?: string | null
}

interface Patient {
  id: string
  name: string
  email?: string
  phone?: string
  gender: string
  weight: number
  height: number
  birthDate?: string
  activityLevel: string
  goal: string
  restrictions: string[]
  pathologies: string[]
  notes?: string
  photoUrl?: string
  consentAt?: string | null
  diets: Diet[]
  workouts: Workout[]
}

const patient = ref<Patient | null>(null)

const avatarGradients = [
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #3b82f6, #2563eb)',
  'linear-gradient(135deg, #8b5cf6, #7c3aed)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #ef4444, #dc2626)',
  'linear-gradient(135deg, #06b6d4, #0891b2)',
]

function avatarGradient(name: string) {
  const idx = name.charCodeAt(0) % avatarGradients.length
  return avatarGradients[idx]
}

function isExpiring(validUntil: string) {
  const days = (new Date(validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  return days >= 0 && days <= 7
}

const goalLabels: Record<string, string> = {
  emagrecimento: 'Emagrecimento',
  ganho_massa: 'Ganho de massa',
  manutencao: 'Manutenção',
  saude: 'Saúde geral',
}
const activityLabels: Record<string, string> = {
  sedentario: 'Sedentário',
  leve: 'Leve',
  moderado: 'Moderado',
  intenso: 'Intenso',
  muito_intenso: 'Extremo',
}

const patientInfo = computed(() => {
  if (!patient.value) return []
  const age = patient.value.birthDate
    ? Math.floor((Date.now() - new Date(patient.value.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null
  const bmi = (patient.value.weight / Math.pow(patient.value.height / 100, 2)).toFixed(1)
  return [
    { label: 'Peso', value: `${patient.value.weight}kg` },
    { label: 'Altura', value: `${patient.value.height}cm` },
    { label: 'IMC', value: bmi },
    { label: 'Objetivo', value: goalLabels[patient.value.goal] || patient.value.goal },
    { label: 'Atividade', value: activityLabels[patient.value.activityLevel] || patient.value.activityLevel },
    ...(age ? [{ label: 'Idade', value: `${age} anos` }] : []),
  ]
})

async function fetchPatient() {
  loading.value = true
  try {
    patient.value = await apiFetch(`/api/patients/${patientId}`)
  } finally {
    loading.value = false
  }
}

async function uploadPhoto(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploadingPhoto.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)
    const token = localStorage.getItem('auth_token')
    const res = await fetch(`/api/patients/${patientId}/photo`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    })
    if (!res.ok) throw new Error('Falha ao enviar foto')
    const { photoUrl } = await res.json()
    if (patient.value) patient.value.photoUrl = photoUrl
    toast.success('Foto atualizada com sucesso.')
  } catch {
    toast.error('Erro ao enviar a foto. Tente novamente.')
  } finally {
    uploadingPhoto.value = false
  }
}

async function generateDiet() {
  generating.value = true
  generateError.value = ''
  try {
    await apiFetch('/api/diet/generate', {
      method: 'POST',
      body: {
        patientId,
        title: dietTitle.value || undefined,
        validUntil: validUntil.value || undefined,
      },
    })
    dietTitle.value = ''
    validUntil.value = ''
    await fetchPatient()
    refreshSidebar?.()
    toast.success('Dieta criada com sucesso.')
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    generateError.value = e?.data?.statusMessage || 'Erro ao gerar a dieta. Verifique sua chave OpenAI.'
  } finally {
    generating.value = false
  }
}

async function generateWorkout() {
  generatingWorkout.value = true
  workoutError.value = ''
  try {
    await apiFetch('/api/workout/generate', {
      method: 'POST',
      body: {
        patientId,
        title: workoutTitle.value || undefined,
        daysPerWeek: workoutDays.value,
      },
    })
    workoutTitle.value = ''
    await fetchPatient()
    refreshSidebar?.()
    toast.success('Treino criado com sucesso.')
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    workoutError.value = e?.data?.statusMessage || 'Erro ao gerar o treino. Verifique sua chave de IA.'
  } finally {
    generatingWorkout.value = false
  }
}

async function onManualSaved(kind: 'diet' | 'workout') {
  if (kind === 'diet') showDietManual.value = false
  else showWorkoutManual.value = false
  await fetchPatient()
  refreshSidebar?.()
  toast.success(kind === 'diet' ? 'Dieta criada com sucesso.' : 'Treino criado com sucesso.')
}

async function downloadWorkoutPdf(workoutId: string, title: string) {
  try {
    const token = localStorage.getItem('auth_token')
    const res = await fetch(`/api/workout/${workoutId}/pdf`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) throw new Error()
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    toast.error('Erro ao gerar o PDF. Tente novamente.')
  }
}

async function downloadPdf(dietId: string, title: string) {
  try {
    const token = localStorage.getItem('auth_token')
    const res = await fetch(`/api/pdf/${dietId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) throw new Error()
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    toast.error('Erro ao gerar o PDF. Tente novamente.')
  }
}

async function handleEdit(formData: Record<string, unknown>) {
  editLoading.value = true
  editError.value = ''
  try {
    await apiFetch(`/api/patients/${patientId}`, { method: 'PUT', body: formData })
    showEditModal.value = false
    toast.success('Paciente atualizado com sucesso.')
    await fetchPatient()
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    editError.value = e?.data?.statusMessage || 'Erro ao salvar.'
  } finally {
    editLoading.value = false
  }
}

async function confirmDelete() {
  const ok = await confirm({
    title: 'Mover para a lixeira',
    message: `${patient.value?.name} sai da lista de ativos. As dietas e treinos são preservados e você pode restaurar depois.`,
    confirmLabel: 'Mover para lixeira',
    danger: true,
  })
  if (!ok) return
  try {
    await apiFetch(`/api/patients/${patientId}`, { method: 'DELETE' })
    toast.success('Paciente movido para a lixeira.')
    refreshSidebar?.()
    await router.push('/dashboard/patients')
  } catch {
    toast.error('Erro ao mover o paciente.')
  }
}

async function registerConsent() {
  savingConsent.value = true
  try {
    await apiFetch(`/api/patients/${patientId}`, {
      method: 'PUT',
      body: { ...patient.value, consentAt: new Date().toISOString() },
    })
    await fetchPatient()
    toast.success('Consentimento registrado.')
  } catch {
    toast.error('Erro ao registrar o consentimento.')
  } finally {
    savingConsent.value = false
  }
}

async function duplicateDiet(dietId: string) {
  try {
    await apiFetch(`/api/diet/${dietId}/duplicate`, { method: 'POST' })
    await fetchPatient()
    refreshSidebar?.()
    toast.success('Plano duplicado — edite a cópia à vontade.')
  } catch {
    toast.error('Erro ao duplicar o plano.')
  }
}

async function duplicateWorkout(workoutId: string) {
  try {
    await apiFetch(`/api/workout/${workoutId}/duplicate`, { method: 'POST' })
    await fetchPatient()
    refreshSidebar?.()
    toast.success('Treino duplicado — edite a cópia à vontade.')
  } catch {
    toast.error('Erro ao duplicar o treino.')
  }
}

onMounted(fetchPatient)
</script>
