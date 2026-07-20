<template>
  <div class="card">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h2 class="text-base font-bold text-neutral-900">
          <i class="pi pi-chart-line text-primary-500 mr-1.5" style="font-size:0.9rem"></i>
          Evolução
        </h2>
        <p v-if="summary" class="text-xs mt-1" :class="summary.cls">
          {{ summary.text }}
        </p>
        <p v-else class="text-xs text-neutral-400 mt-1">
          Registre o peso a cada consulta para acompanhar a evolução.
        </p>
      </div>
      <button @click="showForm = !showForm" class="btn-secondary btn-sm">
        <i class="pi" :class="showForm ? 'pi-times' : 'pi-plus'" style="font-size:0.7rem"></i>
        {{ showForm ? 'Cancelar' : 'Nova medição' }}
      </button>
    </div>

    <!-- Formulário -->
    <div v-if="showForm" class="border border-neutral-200 rounded-xl p-4 mb-4 bg-neutral-50/50">
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div>
          <span class="text-xs text-neutral-400">Data</span>
          <input v-model="form.measuredAt" type="date" class="input" />
        </div>
        <div>
          <span class="text-xs text-neutral-400">Peso (kg) *</span>
          <input v-model.number="form.weight" type="number" step="0.1" min="0" class="input" />
        </div>
        <div>
          <span class="text-xs text-neutral-400">% Gordura</span>
          <input v-model.number="form.bodyFat" type="number" step="0.1" min="0" class="input" />
        </div>
        <div>
          <span class="text-xs text-neutral-400">Cintura (cm)</span>
          <input v-model.number="form.waist" type="number" step="0.1" min="0" class="input" />
        </div>
        <div>
          <span class="text-xs text-neutral-400">Quadril (cm)</span>
          <input v-model.number="form.hip" type="number" step="0.1" min="0" class="input" />
        </div>
        <div>
          <span class="text-xs text-neutral-400">Braço (cm)</span>
          <input v-model.number="form.arm" type="number" step="0.1" min="0" class="input" />
        </div>
      </div>
      <div class="mt-3 flex flex-col sm:flex-row gap-3">
        <input v-model="form.notes" class="input flex-1" placeholder="Observação (opcional)" />
        <button @click="save" class="btn-primary whitespace-nowrap" :disabled="saving">
          <span v-if="saving" class="spinner w-4 h-4"></span>
          <i v-else class="pi pi-check"></i>
          {{ saving ? 'Salvando...' : 'Registrar' }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="h-40 bg-neutral-50 rounded-xl animate-pulse"></div>

    <div v-else-if="measurements.length === 0" class="text-center py-8">
      <div class="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto mb-3">
        <i class="pi pi-chart-line text-neutral-300" style="font-size:1.1rem"></i>
      </div>
      <p class="text-sm text-neutral-400">Nenhuma medição registrada ainda.</p>
    </div>

    <template v-else>
      <!-- Gráfico de peso (SVG puro, sem dependência) -->
      <div v-if="measurements.length > 1" class="mb-5 overflow-x-auto">
        <svg :viewBox="`0 0 ${chart.w} ${chart.h}`" class="w-full" style="min-width:320px; height:180px">
          <!-- grade -->
          <line
            v-for="(gy, i) in chart.gridY" :key="'g' + i"
            :x1="chart.padX" :x2="chart.w - 8" :y1="gy.y" :y2="gy.y"
            stroke="#f3f4f6" stroke-width="1"
          />
          <text
            v-for="(gy, i) in chart.gridY" :key="'t' + i"
            :x="0" :y="gy.y + 3" font-size="9" fill="#9ca3af"
          >{{ gy.label }}</text>

          <!-- área + linha -->
          <path :d="chart.areaPath" fill="#16a34a" fill-opacity="0.08" />
          <path :d="chart.linePath" fill="none" stroke="#16a34a" stroke-width="2"
                stroke-linejoin="round" stroke-linecap="round" />

          <!-- pontos -->
          <g v-for="(p, i) in chart.points" :key="'p' + i">
            <circle :cx="p.x" :cy="p.y" r="3.5" fill="#fff" stroke="#16a34a" stroke-width="2" />
            <title>{{ p.label }}</title>
          </g>
        </svg>
      </div>

      <!-- Tabela -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-neutral-50">
              <th class="text-left px-3 py-2 text-xs text-neutral-400 font-semibold">Data</th>
              <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold">Peso</th>
              <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold">Δ</th>
              <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold hidden sm:table-cell">% Gord.</th>
              <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold hidden md:table-cell">Cintura</th>
              <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold hidden md:table-cell">Quadril</th>
              <th class="text-center px-3 py-2 text-xs text-neutral-400 font-semibold hidden lg:table-cell">Braço</th>
              <th class="w-10"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rowsDesc" :key="row.id" class="border-t border-neutral-50 hover:bg-neutral-50/80">
              <td class="px-3 py-2.5 text-neutral-700">
                {{ new Date(row.measuredAt).toLocaleDateString('pt-BR') }}
                <span v-if="row.notes" class="block text-xs text-neutral-400 truncate max-w-[160px]">{{ row.notes }}</span>
              </td>
              <td class="px-3 py-2.5 text-center font-semibold text-neutral-800">{{ row.weight }} kg</td>
              <td class="px-3 py-2.5 text-center text-xs" :class="row.deltaCls">{{ row.deltaLabel }}</td>
              <td class="px-3 py-2.5 text-center text-neutral-500 hidden sm:table-cell">{{ row.bodyFat ?? '—' }}</td>
              <td class="px-3 py-2.5 text-center text-neutral-500 hidden md:table-cell">{{ row.waist ?? '—' }}</td>
              <td class="px-3 py-2.5 text-center text-neutral-500 hidden md:table-cell">{{ row.hip ?? '—' }}</td>
              <td class="px-3 py-2.5 text-center text-neutral-500 hidden lg:table-cell">{{ row.arm ?? '—' }}</td>
              <td class="px-2 py-2.5 text-center">
                <button @click="remove(row)" class="text-neutral-300 hover:text-red-500" title="Remover">
                  <i class="pi pi-times" style="font-size:0.7rem"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ patientId: string }>()
const emit = defineEmits<{ changed: [] }>()

const { apiFetch } = useAuth()
const toast = useToast()
const { confirm } = useConfirm()

interface Measurement {
  id: string
  measuredAt: string
  weight: number
  bodyFat?: number | null
  waist?: number | null
  hip?: number | null
  arm?: number | null
  notes?: string | null
}

const measurements = ref<Measurement[]>([])
const loading = ref(true)
const saving = ref(false)
const showForm = ref(false)

const form = reactive({
  measuredAt: new Date().toISOString().slice(0, 10),
  weight: null as number | null,
  bodyFat: null as number | null,
  waist: null as number | null,
  hip: null as number | null,
  arm: null as number | null,
  notes: '',
})

async function load() {
  loading.value = true
  try {
    measurements.value = await apiFetch(`/api/patients/${props.patientId}/measurements`)
  } catch {
    toast.error('Erro ao carregar o histórico.')
  } finally {
    loading.value = false
  }
}

async function save() {
  if (!form.weight || form.weight <= 0) {
    toast.error('Informe o peso.')
    return
  }
  saving.value = true
  try {
    await apiFetch(`/api/patients/${props.patientId}/measurements`, { method: 'POST', body: { ...form } })
    Object.assign(form, {
      measuredAt: new Date().toISOString().slice(0, 10),
      weight: null, bodyFat: null, waist: null, hip: null, arm: null, notes: '',
    })
    showForm.value = false
    await load()
    emit('changed')
    toast.success('Medição registrada.')
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    toast.error(e?.data?.statusMessage || 'Erro ao registrar a medição.')
  } finally {
    saving.value = false
  }
}

async function remove(row: Measurement) {
  const ok = await confirm({
    title: 'Remover medição',
    message: `Remover o registro de ${new Date(row.measuredAt).toLocaleDateString('pt-BR')}?`,
    confirmLabel: 'Remover',
    danger: true,
  })
  if (!ok) return
  try {
    await apiFetch(`/api/measurements/${row.id}`, { method: 'DELETE' })
    await load()
    emit('changed')
    toast.success('Medição removida.')
  } catch {
    toast.error('Erro ao remover a medição.')
  }
}

/** Linhas em ordem decrescente, com a variação em relação à medição anterior. */
const rowsDesc = computed(() => {
  const asc = measurements.value
  return asc
    .map((m, i) => {
      const prev = i > 0 ? asc[i - 1] : null
      const delta = prev ? m.weight - prev.weight : null
      return {
        ...m,
        deltaLabel: delta === null ? '—' : `${delta > 0 ? '+' : ''}${delta.toFixed(1)}`,
        deltaCls: delta === null ? 'text-neutral-300'
          : delta < 0 ? 'text-primary-600 font-semibold'
          : delta > 0 ? 'text-amber-600 font-semibold'
          : 'text-neutral-400',
      }
    })
    .reverse()
})

const summary = computed(() => {
  const list = measurements.value
  if (list.length < 2) return null
  const diff = list[list.length - 1].weight - list[0].weight
  const abs = Math.abs(diff).toFixed(1)
  if (diff === 0) return { text: 'Peso mantido desde o início.', cls: 'text-neutral-500' }
  return diff < 0
    ? { text: `−${abs} kg desde a primeira medição`, cls: 'text-primary-600 font-medium' }
    : { text: `+${abs} kg desde a primeira medição`, cls: 'text-amber-600 font-medium' }
})

/** Gráfico de linha em SVG — evita puxar uma lib de chart só para isso. */
const chart = computed(() => {
  const w = 600, h = 180, padX = 34, padY = 16
  const list = measurements.value
  const weights = list.map(m => m.weight)
  const min = Math.min(...weights)
  const max = Math.max(...weights)
  // Margem para a linha não colar nas bordas quando a variação é pequena.
  const span = max - min || 1
  const lo = min - span * 0.15
  const hi = max + span * 0.15

  const x = (i: number) => padX + (i * (w - padX - 8)) / Math.max(list.length - 1, 1)
  const y = (v: number) => padY + ((hi - v) / (hi - lo)) * (h - padY * 2)

  const points = list.map((m, i) => ({
    x: x(i),
    y: y(m.weight),
    label: `${new Date(m.measuredAt).toLocaleDateString('pt-BR')}: ${m.weight} kg`,
  }))

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const areaPath = points.length
    ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${h - padY} L${points[0].x.toFixed(1)},${h - padY} Z`
    : ''

  const gridY = [hi, (hi + lo) / 2, lo].map(v => ({ y: y(v), label: v.toFixed(1) }))

  return { w, h, padX, points, linePath, areaPath, gridY }
})

onMounted(load)
</script>
