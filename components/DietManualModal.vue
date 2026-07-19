<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" @click.self="$emit('close')">
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[92vh] overflow-y-auto">
      <!-- Header -->
      <div class="flex items-center justify-between p-6 border-b border-neutral-100 sticky top-0 bg-white z-10 rounded-t-2xl">
        <div>
          <h3 class="text-lg font-bold">{{ isEdit ? 'Editar Dieta' : 'Dieta Manual' }}</h3>
          <p class="text-xs text-neutral-400 mt-0.5">
            {{ isEdit ? 'As alterações substituem o plano atual e o PDF' : 'Monte o plano à mão — gera o mesmo PDF da IA' }}
          </p>
        </div>
        <button @click="$emit('close')" class="btn-ghost btn-sm !px-2">
          <i class="pi pi-times"></i>
        </button>
      </div>

      <div class="p-6 space-y-6">
        <!-- Cabeçalho do plano -->
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="label">Título do plano</label>
            <input v-model="form.title" class="input" placeholder="Ex: Plano de Emagrecimento" />
          </div>
          <div>
            <label class="label">Válido até</label>
            <input v-model="form.validUntil" type="date" class="input" />
          </div>
        </div>

        <div>
          <label class="label">Objetivo nutricional</label>
          <textarea v-model="form.objective" class="textarea" rows="2" placeholder="Estratégia e objetivo do plano..."></textarea>
        </div>

        <!-- Macros -->
        <div>
          <label class="label">Metas diárias</label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span class="text-xs text-neutral-400">Calorias (auto)</span>
              <input :value="computedTotalCalories" disabled class="input !bg-neutral-50" />
            </div>
            <div>
              <span class="text-xs text-neutral-400">Proteínas (g)</span>
              <input v-model.number="form.macros.protein" type="number" min="0" class="input" />
            </div>
            <div>
              <span class="text-xs text-neutral-400">Carboidratos (g)</span>
              <input v-model.number="form.macros.carbs" type="number" min="0" class="input" />
            </div>
            <div>
              <span class="text-xs text-neutral-400">Gorduras (g)</span>
              <input v-model.number="form.macros.fat" type="number" min="0" class="input" />
            </div>
          </div>
        </div>

        <!-- Refeições -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="label !mb-0">Refeições</label>
            <button @click="addMeal" class="btn-secondary btn-sm">
              <i class="pi pi-plus" style="font-size:0.65rem"></i> Refeição
            </button>
          </div>

          <div v-for="(meal, mi) in form.meals" :key="mi" class="border border-neutral-200 rounded-xl p-4 mb-3 bg-neutral-50/50">
            <div class="flex flex-wrap items-end gap-3 mb-3">
              <div class="flex-1 min-w-[140px]">
                <span class="text-xs text-neutral-400">Nome</span>
                <input v-model="meal.name" class="input" placeholder="Café da Manhã" />
              </div>
              <div class="w-24">
                <span class="text-xs text-neutral-400">Horário</span>
                <input v-model="meal.time" class="input" placeholder="07:00" />
              </div>
              <div class="w-20">
                <span class="text-xs text-neutral-400">Kcal</span>
                <input :value="mealCalories(meal)" disabled class="input !bg-neutral-100 text-center" />
              </div>
              <button @click="form.meals.splice(mi, 1)" class="btn-ghost btn-sm !text-red-500 hover:!bg-red-50" title="Remover refeição">
                <i class="pi pi-trash"></i>
              </button>
            </div>

            <!-- Alimentos -->
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-xs text-neutral-400">
                    <th class="text-left font-medium pb-1 pl-1">Alimento</th>
                    <th class="text-left font-medium pb-1 w-16">Qtd</th>
                    <th class="text-left font-medium pb-1 w-20">Unid.</th>
                    <th class="text-left font-medium pb-1 w-16">Kcal</th>
                    <th class="text-left font-medium pb-1 w-14">Prot</th>
                    <th class="text-left font-medium pb-1 w-14">Carb</th>
                    <th class="text-left font-medium pb-1 w-14">Gord</th>
                    <th class="w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(food, fi) in meal.foods" :key="fi">
                    <td class="pr-1 py-1"><input v-model="food.name" class="input !px-2 !py-1.5" placeholder="Ovos" /></td>
                    <td class="pr-1 py-1"><input v-model="food.quantity" class="input !px-2 !py-1.5" placeholder="3" /></td>
                    <td class="pr-1 py-1"><input v-model="food.unit" class="input !px-2 !py-1.5" placeholder="un" /></td>
                    <td class="pr-1 py-1"><input v-model.number="food.calories" type="number" min="0" class="input !px-2 !py-1.5" /></td>
                    <td class="pr-1 py-1"><input v-model.number="food.protein" type="number" min="0" class="input !px-2 !py-1.5" /></td>
                    <td class="pr-1 py-1"><input v-model.number="food.carbs" type="number" min="0" class="input !px-2 !py-1.5" /></td>
                    <td class="pr-1 py-1"><input v-model.number="food.fat" type="number" min="0" class="input !px-2 !py-1.5" /></td>
                    <td class="py-1 text-center">
                      <button @click="meal.foods.splice(fi, 1)" class="text-neutral-300 hover:text-red-500">
                        <i class="pi pi-times" style="font-size:0.7rem"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button @click="addFood(meal)" class="btn-ghost btn-sm mt-2 !text-primary-600">
              <i class="pi pi-plus" style="font-size:0.6rem"></i> Alimento
            </button>
          </div>
        </div>

        <!-- Substituições -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="label !mb-0">Tabela de substituições <span class="text-neutral-400 font-normal">(opcional)</span></label>
            <button @click="form.substitutions.push({ category: '', original: '', alternativesText: '' })" class="btn-secondary btn-sm">
              <i class="pi pi-plus" style="font-size:0.65rem"></i> Linha
            </button>
          </div>
          <div v-for="(sub, si) in form.substitutions" :key="si" class="flex flex-wrap gap-2 mb-2">
            <input v-model="sub.category" class="input flex-1 min-w-[120px]" placeholder="Categoria (Carboidratos)" />
            <input v-model="sub.original" class="input flex-1 min-w-[120px]" placeholder="Alimento base (Arroz branco)" />
            <input v-model="sub.alternativesText" class="input flex-[2] min-w-[160px]" placeholder="Alternativas separadas por vírgula" />
            <button @click="form.substitutions.splice(si, 1)" class="btn-ghost btn-sm !text-red-500 hover:!bg-red-50">
              <i class="pi pi-trash"></i>
            </button>
          </div>
        </div>

        <!-- Extras -->
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="label">Hidratação</label>
            <textarea v-model="form.hydration" class="textarea" rows="2" placeholder="Ex: 35ml por kg de peso..."></textarea>
          </div>
          <div>
            <label class="label">Observações gerais</label>
            <textarea v-model="form.generalNotes" class="textarea" rows="2"></textarea>
          </div>
        </div>
        <div>
          <label class="label">Suplementação <span class="text-neutral-400 font-normal">(uma por linha, opcional)</span></label>
          <textarea v-model="form.supplementsText" class="textarea" rows="2" placeholder="Whey protein 30g pós-treino"></textarea>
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
          {{ saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Salvar plano' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface DietContent {
  title?: string
  objective?: string
  macros?: { protein?: number; carbs?: number; fat?: number }
  meals?: Array<{
    name?: string
    time?: string
    notes?: string
    foods?: Array<{ name?: string; quantity?: string; unit?: string; calories?: number; protein?: number; carbs?: number; fat?: number }>
  }>
  substitutions?: Array<{ category?: string; original?: string; alternatives?: string[] }>
  hydration?: string
  generalNotes?: string
  supplements?: string[]
}

const props = defineProps<{
  patientId: string
  patientName: string
  /** presente = modo edição (PUT); ausente = criação (POST) */
  dietId?: string
  initial?: DietContent | null
  initialTitle?: string
  initialValidUntil?: string | null
}>()
const emit = defineEmits<{ close: []; saved: [] }>()
const { apiFetch } = useAuth()

const isEdit = computed(() => !!props.dietId)

interface FoodRow { name: string; quantity: string; unit: string; calories: number; protein: number; carbs: number; fat: number }
interface MealRow { name: string; time: string; notes: string; foods: FoodRow[] }
interface SubRow { category: string; original: string; alternativesText: string }

const saving = ref(false)
const error = ref('')

function emptyFood(): FoodRow {
  return { name: '', quantity: '', unit: '', calories: 0, protein: 0, carbs: 0, fat: 0 }
}
function emptyMeal(): MealRow {
  return { name: '', time: '', notes: '', foods: [emptyFood()] }
}

/** ISO/Date -> yyyy-MM-dd para o <input type="date"> */
function toDateInput(value?: string | null) {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
}

/** Converte o content salvo de volta para o formato do formulário */
function buildForm() {
  const c = props.initial
  if (!c) {
    return {
      title: props.initialTitle || '',
      validUntil: toDateInput(props.initialValidUntil),
      objective: '',
      macros: { protein: 0, carbs: 0, fat: 0 },
      meals: [emptyMeal()] as MealRow[],
      substitutions: [] as SubRow[],
      hydration: '',
      generalNotes: '',
      supplementsText: '',
    }
  }
  const meals: MealRow[] = (c.meals || []).map(m => ({
    name: m.name || '',
    time: m.time || '',
    notes: m.notes || '',
    foods: (m.foods || []).map(f => ({
      name: f.name || '',
      quantity: f.quantity != null ? String(f.quantity) : '',
      unit: f.unit || '',
      calories: Number(f.calories) || 0,
      protein: Number(f.protein) || 0,
      carbs: Number(f.carbs) || 0,
      fat: Number(f.fat) || 0,
    })),
  }))
  return {
    title: props.initialTitle || c.title || '',
    validUntil: toDateInput(props.initialValidUntil),
    objective: c.objective || '',
    macros: {
      protein: Number(c.macros?.protein) || 0,
      carbs: Number(c.macros?.carbs) || 0,
      fat: Number(c.macros?.fat) || 0,
    },
    meals: meals.length ? meals : [emptyMeal()],
    substitutions: (c.substitutions || []).map(s => ({
      category: s.category || '',
      original: s.original || '',
      alternativesText: (s.alternatives || []).join(', '),
    })) as SubRow[],
    hydration: c.hydration || '',
    generalNotes: c.generalNotes || '',
    supplementsText: (c.supplements || []).join('\n'),
  }
}

const form = reactive(buildForm())

function addMeal() { form.meals.push(emptyMeal()) }
function addFood(meal: MealRow) { meal.foods.push(emptyFood()) }

function mealCalories(meal: MealRow) {
  return meal.foods.reduce((s, f) => s + (Number(f.calories) || 0), 0)
}
const computedTotalCalories = computed(() => form.meals.reduce((s, m) => s + mealCalories(m), 0))

async function save() {
  error.value = ''
  const meals = form.meals
    .map(m => ({
      name: m.name.trim(),
      time: m.time.trim(),
      totalCalories: mealCalories(m),
      notes: m.notes?.trim() || undefined,
      foods: m.foods
        .filter(f => f.name.trim())
        .map(f => ({
          name: f.name.trim(),
          quantity: String(f.quantity).trim() || '1',
          unit: f.unit.trim() || 'porção',
          calories: Number(f.calories) || 0,
          protein: Number(f.protein) || 0,
          carbs: Number(f.carbs) || 0,
          fat: Number(f.fat) || 0,
        })),
    }))
    .filter(m => m.name && m.foods.length > 0)

  if (meals.length === 0) {
    error.value = 'Adicione pelo menos uma refeição com nome e um alimento.'
    return
  }

  const content = {
    title: form.title || 'Plano Alimentar',
    objective: form.objective.trim(),
    totalCalories: computedTotalCalories.value,
    macros: {
      protein: Number(form.macros.protein) || 0,
      carbs: Number(form.macros.carbs) || 0,
      fat: Number(form.macros.fat) || 0,
    },
    meals,
    substitutions: form.substitutions
      .filter(s => s.original.trim() || s.category.trim())
      .map(s => ({
        category: s.category.trim(),
        original: s.original.trim(),
        alternatives: s.alternativesText.split(',').map(a => a.trim()).filter(Boolean),
      })),
    hydration: form.hydration.trim(),
    generalNotes: form.generalNotes.trim(),
    supplements: form.supplementsText.split('\n').map(s => s.trim()).filter(Boolean),
  }

  saving.value = true
  try {
    if (isEdit.value) {
      await apiFetch(`/api/diet/${props.dietId}`, {
        method: 'PUT',
        body: {
          title: form.title || undefined,
          validUntil: form.validUntil || null,
          content,
        },
      })
    } else {
      await apiFetch('/api/diet/manual', {
        method: 'POST',
        body: {
          patientId: props.patientId,
          title: form.title || undefined,
          validUntil: form.validUntil || undefined,
          content,
        },
      })
    }
    emit('saved')
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string } }
    error.value = e?.data?.statusMessage || 'Erro ao salvar o plano.'
  } finally {
    saving.value = false
  }
}
</script>
