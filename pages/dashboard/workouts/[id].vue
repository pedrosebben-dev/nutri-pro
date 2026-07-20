<template>
  <div>
    <!-- Breadcrumbs -->
    <nav class="breadcrumbs">
      <NuxtLink to="/dashboard">Dashboard</NuxtLink>
      <i class="pi pi-chevron-right"></i>
      <NuxtLink to="/dashboard/workouts">Treinos</NuxtLink>
      <i class="pi pi-chevron-right"></i>
      <span class="text-neutral-600 font-medium truncate max-w-xs">{{ workout?.title || '...' }}</span>
    </nav>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="h-24 bg-white rounded-xl border border-neutral-100 animate-pulse"></div>
      <div class="grid grid-cols-3 gap-4">
        <div v-for="i in 3" :key="i" class="h-24 bg-white rounded-xl border border-neutral-100 animate-pulse"></div>
      </div>
      <div class="h-64 bg-white rounded-xl border border-neutral-100 animate-pulse"></div>
    </div>

    <div v-else-if="workout && content">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="page-title">{{ workout.title }}</h1>
          <p class="page-subtitle flex items-center gap-2 flex-wrap">
            <NuxtLink :to="`/dashboard/patients/${workout.patient.id}`" class="hover:text-primary-600 transition-colors">
              <i class="pi pi-user mr-1" style="font-size:0.75rem"></i>{{ workout.patient.name }}
            </NuxtLink>
            <span class="text-neutral-300">•</span>
            <span>
              <i class="pi pi-calendar mr-1" style="font-size:0.75rem"></i>
              {{ new Date(workout.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) }}
            </span>
            <span v-if="workout.validUntil" :class="isExpired(workout.validUntil) ? 'text-red-500' : isExpiring(workout.validUntil) ? 'text-amber-500' : 'text-neutral-400'">
              <span class="text-neutral-300 mr-2">•</span>
              <i class="pi pi-clock mr-1" style="font-size:0.75rem"></i>
              Válido até {{ new Date(workout.validUntil).toLocaleDateString('pt-BR') }}
            </span>
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button @click="showEditModal = true" class="btn-secondary">
            <i class="pi pi-pencil"></i>
            Editar
          </button>
          <button @click="showEmailModal = true" class="btn-secondary">
            <i class="pi pi-envelope"></i>
            Enviar por e-mail
          </button>
          <button @click="downloadPdf" class="btn-primary" :disabled="downloading">
            <span v-if="downloading" class="spinner w-4 h-4"></span>
            <i v-else class="pi pi-download"></i>
            {{ downloading ? 'Gerando PDF...' : 'Baixar PDF' }}
          </button>
          <button @click="confirmDelete" class="btn-ghost !text-red-500 hover:!bg-red-50">
            <i class="pi pi-trash"></i>
          </button>
        </div>
      </div>

      <!-- Overview cards -->
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="card text-center !py-5">
          <div class="text-3xl font-bold text-primary-600">{{ content.daysPerWeek }}</div>
          <div class="text-xs text-neutral-400 mt-1 font-medium uppercase tracking-wide">Dias / semana</div>
        </div>
        <div class="card text-center !py-5">
          <div class="text-3xl font-bold text-blue-600 truncate px-2">{{ content.split || '—' }}</div>
          <div class="text-xs text-neutral-400 mt-1 font-medium uppercase tracking-wide">Divisão</div>
        </div>
        <div class="card text-center !py-5">
          <div class="text-3xl font-bold text-purple-600">{{ content.days.length }}</div>
          <div class="text-xs text-neutral-400 mt-1 font-medium uppercase tracking-wide">Treinos</div>
        </div>
      </div>

      <!-- Objective -->
      <div v-if="content.objective" class="card mb-5 !py-4 border-l-4 border-primary-400">
        <p class="text-sm text-neutral-600">
          <strong class="text-primary-700">Objetivo do Treino:</strong> {{ content.objective }}
        </p>
      </div>

      <!-- Training days -->
      <div class="card mb-5">
        <h2 class="text-base font-bold text-neutral-900 mb-4">
          <i class="pi pi-list text-primary-500 mr-2" style="font-size:0.9rem"></i>
          Divisão de Treinos
        </h2>
        <div class="space-y-4">
          <div v-for="(day, di) in content.days" :key="di" class="border border-neutral-100 rounded-xl overflow-hidden">
            <div class="bg-gradient-to-r from-primary-50 to-transparent px-4 py-3 flex items-center justify-between">
              <div>
                <span class="font-bold text-primary-800">{{ day.name }}</span>
                <span v-if="day.notes" class="text-xs text-neutral-500 ml-2">— {{ day.notes }}</span>
              </div>
              <span class="text-sm font-bold text-primary-700 bg-primary-100 px-2.5 py-0.5 rounded-full">
                {{ day.focus }}
              </span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="bg-neutral-50">
                    <th class="text-left px-4 py-2 text-xs text-neutral-400 font-semibold">Exercício</th>
                    <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold">Séries</th>
                    <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold">Reps</th>
                    <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold">Descanso</th>
                    <th class="text-left px-3 py-2 text-xs text-neutral-400 font-semibold hidden sm:table-cell">Obs</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(ex, i) in day.exercises"
                    :key="i"
                    class="border-t border-neutral-50 hover:bg-neutral-50/80 transition-colors"
                  >
                    <td class="px-4 py-2.5 font-medium text-neutral-800">{{ ex.name }}</td>
                    <td class="px-3 py-2.5 text-center text-neutral-500">{{ ex.sets }}</td>
                    <td class="px-3 py-2.5 text-center text-neutral-500">{{ ex.reps }}</td>
                    <td class="px-3 py-2.5 text-center text-neutral-500 text-xs">{{ ex.rest }}</td>
                    <td class="px-3 py-2.5 text-neutral-400 text-xs hidden sm:table-cell">{{ ex.notes || '—' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Warmup / Cardio / Progression / Notes -->
      <div class="grid md:grid-cols-2 gap-5">
        <div v-if="content.warmup" class="card border-l-4 border-blue-400 !py-4">
          <h3 class="font-bold text-blue-800 mb-2 text-sm">
            <i class="pi pi-sun mr-1.5"></i>Aquecimento
          </h3>
          <p class="text-sm text-neutral-600">{{ content.warmup }}</p>
        </div>
        <div v-if="content.cardio" class="card border-l-4 border-primary-400 !py-4">
          <h3 class="font-bold text-primary-800 mb-2 text-sm">
            <i class="pi pi-heart mr-1.5"></i>Cardio / Aeróbico
          </h3>
          <p class="text-sm text-neutral-600">{{ content.cardio }}</p>
        </div>
        <div v-if="content.progression" class="card border-l-4 border-purple-400 !py-4">
          <h3 class="font-bold text-purple-800 mb-2 text-sm">
            <i class="pi pi-chart-line mr-1.5"></i>Progressão de Carga
          </h3>
          <p class="text-sm text-neutral-600">{{ content.progression }}</p>
        </div>
        <div v-if="content.generalNotes" class="card border-l-4 border-amber-400 !py-4">
          <h3 class="font-bold text-amber-800 mb-2 text-sm">
            <i class="pi pi-exclamation-circle mr-1.5"></i>Observações
          </h3>
          <p class="text-sm text-neutral-600">{{ content.generalNotes }}</p>
        </div>
      </div>
    </div>

    <!-- Edit Modal -->
    <WorkoutManualModal
      v-if="showEditModal && workout"
      :patient-id="workout.patient.id"
      :patient-name="workout.patient.name"
      :workout-id="workout.id"
      :initial="content"
      :initial-title="workout.title"
      :initial-valid-until="workout.validUntil ?? null"
      @close="showEditModal = false"
      @saved="onEdited"
    />

    <!-- Email Modal -->
    <div v-if="showEmailModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" @click.self="showEmailModal = false">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div class="flex items-center justify-between p-6 border-b border-neutral-100">
          <div>
            <h3 class="text-lg font-bold">Enviar Treino por E-mail</h3>
            <p class="text-xs text-neutral-400 mt-0.5">PDF será enviado como anexo</p>
          </div>
          <button @click="showEmailModal = false" class="btn-ghost btn-sm !px-2">
            <i class="pi pi-times"></i>
          </button>
        </div>
        <div class="p-6 space-y-4">
          <div>
            <label class="label">
              <i class="pi pi-envelope mr-1.5 text-neutral-400" style="font-size:0.75rem"></i>
              E-mail do destinatário
            </label>
            <input
              v-model="emailTo"
              type="email"
              class="input"
              :class="{ 'input-error': emailError }"
              placeholder="paciente@email.com"
            />
            <p v-if="emailError" class="text-xs text-red-500 mt-1">{{ emailError }}</p>
          </div>
          <div>
            <label class="label">Mensagem personalizada <span class="text-neutral-400 font-normal">(opcional)</span></label>
            <textarea
              v-model="emailMessage"
              class="textarea"
              rows="3"
              placeholder="Ex: Olá! Segue seu plano de treino personalizado. Qualquer dúvida estou à disposição."
            ></textarea>
          </div>
          <div v-if="emailSent" class="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-700 flex items-center gap-2">
            <i class="pi pi-check-circle text-green-500"></i>
            E-mail enviado com sucesso!
          </div>
          <div v-if="emailSendError" class="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
            <i class="pi pi-times-circle mr-1.5"></i>{{ emailSendError }}
          </div>
        </div>
        <div class="px-6 pb-6 flex gap-3">
          <button @click="showEmailModal = false" class="btn-secondary flex-1">Cancelar</button>
          <button @click="sendEmail" class="btn-primary flex-1" :disabled="sendingEmail || emailSent">
            <span v-if="sendingEmail" class="spinner w-4 h-4"></span>
            <i v-else-if="emailSent" class="pi pi-check"></i>
            <i v-else class="pi pi-send"></i>
            {{ sendingEmail ? 'Enviando...' : emailSent ? 'Enviado!' : 'Enviar' }}
          </button>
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
const workoutId = route.params.id as string

const loading = ref(true)
const downloading = ref(false)
const showEditModal = ref(false)
const showEmailModal = ref(false)
const emailTo = ref('')
const emailMessage = ref('')
const emailError = ref('')
const sendingEmail = ref(false)
const emailSent = ref(false)
const emailSendError = ref('')

const workout = ref<{
  id: string
  title: string
  createdAt: string
  validUntil?: string
  patient: { id: string; name: string; email?: string }
  content: unknown
} | null>(null)

const content = computed(() => workout.value?.content as {
  objective: string
  daysPerWeek: number
  split: string
  days: Array<{
    name: string
    focus: string
    notes?: string
    exercises: Array<{ name: string; sets: string; reps: string; rest: string; notes?: string }>
  }>
  warmup?: string
  cardio?: string
  progression?: string
  generalNotes?: string
} | null)

function isExpired(validUntil: string) {
  return new Date(validUntil).getTime() < Date.now()
}

function isExpiring(validUntil: string) {
  const days = (new Date(validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  return days >= 0 && days <= 7
}

async function fetchWorkout() {
  workout.value = await apiFetch(`/api/workout/${workoutId}`)
  if (workout.value?.patient.email && !emailTo.value) emailTo.value = workout.value.patient.email
}

onMounted(async () => {
  try {
    await fetchWorkout()
  } finally {
    loading.value = false
  }
})

async function onEdited() {
  showEditModal.value = false
  await fetchWorkout()
  refreshSidebar?.()
  toast.success('Treino atualizado com sucesso.')
}

async function downloadPdf() {
  downloading.value = true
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
    a.download = `${workout.value?.title.toLowerCase().replace(/\s+/g, '-')}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    toast.error('Erro ao gerar o PDF. Tente novamente.')
  } finally {
    downloading.value = false
  }
}

async function sendEmail() {
  emailError.value = ''
  emailSendError.value = ''
  if (!emailTo.value || !emailTo.value.includes('@')) {
    emailError.value = 'Informe um e-mail válido.'
    return
  }
  sendingEmail.value = true
  try {
    await apiFetch(`/api/workout/${workoutId}/email`, {
      method: 'POST',
      body: { email: emailTo.value, message: emailMessage.value || undefined },
    })
    emailSent.value = true
    toast.success('Treino enviado por e-mail.')
    setTimeout(() => { showEmailModal.value = false; emailSent.value = false }, 2000)
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    emailSendError.value = e?.data?.statusMessage || 'Erro ao enviar o e-mail. Verifique as configurações SMTP.'
  } finally {
    sendingEmail.value = false
  }
}

async function confirmDelete() {
  const ok = await confirm({
    title: 'Excluir plano de treino',
    message: 'Esta ação não pode ser desfeita.',
    confirmLabel: 'Excluir',
    danger: true,
  })
  if (!ok) return
  try {
    await apiFetch(`/api/workout/${workoutId}`, { method: 'DELETE' })
    toast.success('Treino excluído com sucesso.')
    refreshSidebar?.()
    router.push('/dashboard/workouts')
  } catch {
    toast.error('Erro ao excluir o treino.')
  }
}
</script>
