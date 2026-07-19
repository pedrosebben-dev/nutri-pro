<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" @click.self="$emit('close')">
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[92vh] overflow-y-auto">
      <!-- Header -->
      <div class="flex items-center justify-between p-6 border-b border-neutral-100 sticky top-0 bg-white z-10 rounded-t-2xl">
        <div>
          <h3 class="text-lg font-bold">Treino Manual</h3>
          <p class="text-xs text-neutral-400 mt-0.5">Monte o treino à mão — gera o mesmo PDF da IA</p>
        </div>
        <button @click="$emit('close')" class="btn-ghost btn-sm !px-2">
          <i class="pi pi-times"></i>
        </button>
      </div>

      <div class="p-6 space-y-6">
        <!-- Cabeçalho do plano -->
        <div class="grid sm:grid-cols-3 gap-4">
          <div class="sm:col-span-1">
            <label class="label">Título</label>
            <input v-model="form.title" class="input" placeholder="Ex: Hipertrofia ABC" />
          </div>
          <div>
            <label class="label">Divisão (split)</label>
            <input v-model="form.split" class="input" placeholder="ABC, Push/Pull/Legs..." />
          </div>
          <div>
            <label class="label">Válido até</label>
            <input v-model="form.validUntil" type="date" class="input" />
          </div>
        </div>

        <div>
          <label class="label">Objetivo do treino</label>
          <textarea v-model="form.objective" class="textarea" rows="2" placeholder="Estratégia e objetivo do treino..."></textarea>
        </div>

        <!-- Dias de treino -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="label !mb-0">Dias de treino <span class="text-neutral-400 font-normal">({{ form.days.length }} por semana)</span></label>
            <button @click="addDay" class="btn-secondary btn-sm">
              <i class="pi pi-plus" style="font-size:0.65rem"></i> Dia
            </button>
          </div>

          <div v-for="(day, di) in form.days" :key="di" class="border border-neutral-200 rounded-xl p-4 mb-3 bg-neutral-50/50">
            <div class="flex flex-wrap items-end gap-3 mb-3">
              <div class="w-32">
                <span class="text-xs text-neutral-400">Nome do dia</span>
                <input v-model="day.name" class="input" placeholder="Dia A" />
              </div>
              <div class="flex-1 min-w-[160px]">
                <span class="text-xs text-neutral-400">Foco muscular</span>
                <input v-model="day.focus" class="input" placeholder="Peito, Ombro e Tríceps" />
              </div>
              <button @click="form.days.splice(di, 1)" class="btn-ghost btn-sm !text-red-500 hover:!bg-red-50" title="Remover dia">
                <i class="pi pi-trash"></i>
              </button>
            </div>

            <!-- Exercícios -->
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-xs text-neutral-400">
                    <th class="text-left font-medium pb-1 pl-1">Exercício</th>
                    <th class="text-left font-medium pb-1 w-16">Séries</th>
                    <th class="text-left font-medium pb-1 w-20">Reps</th>
                    <th class="text-left font-medium pb-1 w-20">Descanso</th>
                    <th class="text-left font-medium pb-1">Obs</th>
                    <th class="w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ex, ei) in day.exercises" :key="ei">
                    <td class="pr-1 py-1"><input v-model="ex.name" class="input !px-2 !py-1.5" placeholder="Supino reto" /></td>
                    <td class="pr-1 py-1"><input v-model="ex.sets" class="input !px-2 !py-1.5" placeholder="4" /></td>
                    <td class="pr-1 py-1"><input v-model="ex.reps" class="input !px-2 !py-1.5" placeholder="8-12" /></td>
                    <td class="pr-1 py-1"><input v-model="ex.rest" class="input !px-2 !py-1.5" placeholder="60s" /></td>
                    <td class="pr-1 py-1"><input v-model="ex.notes" class="input !px-2 !py-1.5" placeholder="cadência, dica..." /></td>
                    <td class="py-1 text-center">
                      <button @click="day.exercises.splice(ei, 1)" class="text-neutral-300 hover:text-red-500">
                        <i class="pi pi-times" style="font-size:0.7rem"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button @click="addExercise(day)" class="btn-ghost btn-sm mt-2 !text-primary-600">
              <i class="pi pi-plus" style="font-size:0.6rem"></i> Exercício
            </button>
          </div>
        </div>

        <!-- Extras -->
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="label">Aquecimento</label>
            <textarea v-model="form.warmup" class="textarea" rows="2" placeholder="Ex: 5-10 min de esteira..."></textarea>
          </div>
          <div>
            <label class="label">Cardio / Aeróbico</label>
            <textarea v-model="form.cardio" class="textarea" rows="2"></textarea>
          </div>
          <div>
            <label class="label">Progressão de carga</label>
            <textarea v-model="form.progression" class="textarea" rows="2"></textarea>
          </div>
          <div>
            <label class="label">Observações gerais</label>
            <textarea v-model="form.generalNotes" class="textarea" rows="2"></textarea>
          </div>
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
          <i class="pi pi-times-circle mr-1.5"></i>{{ error }}
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 pb-6 flex gap-3 sticky bottom-0 bg-white pt-2 border-t border-neutral-100">
        <button @click="$emit('close')" class="btn-secondary flex-1">Cancelar</button>
        <button @click="save" class="btn-primary flex-1" :disabled="saving">
          <span v-if="saving" class="spinner w-4 h-4"></span>
          <i v-else class="pi pi-check"></i>
          {{ saving ? 'Salvando...' : 'Salvar treino' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ patientId: string; patientName: string }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const { apiFetch } = useAuth()

interface ExerciseRow { name: string; sets: string; reps: string; rest: string; notes: string }
interface DayRow { name: string; focus: string; notes: string; exercises: ExerciseRow[] }

const saving = ref(false)
const error = ref('')

function emptyExercise(): ExerciseRow {
  return { name: '', sets: '', reps: '', rest: '', notes: '' }
}
function emptyDay(letter: string): DayRow {
  return { name: `Dia ${letter}`, focus: '', notes: '', exercises: [emptyExercise()] }
}

const form = reactive({
  title: '',
  split: '',
  validUntil: '',
  objective: '',
  days: [emptyDay('A')] as DayRow[],
  warmup: '',
  cardio: '',
  progression: '',
  generalNotes: '',
})

function addDay() {
  const letter = String.fromCharCode(65 + form.days.length) // A, B, C...
  form.days.push(emptyDay(letter))
}
function addExercise(day: DayRow) { day.exercises.push(emptyExercise()) }

async function save() {
  error.value = ''
  const days = form.days
    .map(d => ({
      name: d.name.trim(),
      focus: d.focus.trim(),
      notes: d.notes?.trim() || undefined,
      exercises: d.exercises
        .filter(e => e.name.trim())
        .map(e => ({
          name: e.name.trim(),
          sets: String(e.sets).trim() || '-',
          reps: String(e.reps).trim() || '-',
          rest: String(e.rest).trim() || '-',
          notes: e.notes?.trim() || undefined,
        })),
    }))
    .filter(d => d.name && d.exercises.length > 0)

  if (days.length === 0) {
    error.value = 'Adicione pelo menos um dia com nome e um exercício.'
    return
  }

  const content = {
    title: form.title || 'Plano de Treino',
    objective: form.objective.trim(),
    daysPerWeek: days.length,
    split: form.split.trim() || `${days.length}x/semana`,
    days,
    warmup: form.warmup.trim() || undefined,
    cardio: form.cardio.trim() || undefined,
    progression: form.progression.trim() || undefined,
    generalNotes: form.generalNotes.trim() || undefined,
  }

  saving.value = true
  try {
    await apiFetch('/api/workout/manual', {
      method: 'POST',
      body: {
        patientId: props.patientId,
        title: form.title || undefined,
        validUntil: form.validUntil || undefined,
        content,
      },
    })
    emit('saved')
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    error.value = e?.data?.statusMessage || 'Erro ao salvar o treino.'
  } finally {
    saving.value = false
  }
}
</script>
