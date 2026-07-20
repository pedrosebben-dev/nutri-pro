<template>
  <div class="relative">
    <input
      ref="inputEl"
      :value="modelValue"
      class="input !px-2 !py-1.5"
      :placeholder="placeholder"
      autocomplete="off"
      @input="onInput"
      @focus="onFocus"
      @keydown="onKeydown"
      @blur="onBlur"
    />

    <!--
      Teleport + position:fixed: a lista fica dentro de uma <td> em container
      com overflow-x-auto, dentro de um modal com overflow-y-auto. Esses
      containers recortam qualquer elemento absoluto, então o dropdown existia
      mas ficava invisível. Renderizando no body isso deixa de acontecer.
    -->
    <Teleport to="body">
      <div
        v-if="open && results.length"
        class="fixed bg-white rounded-xl shadow-2xl border border-neutral-200 py-1 z-[200] overflow-y-auto"
        :style="dropdownStyle"
      >
        <button
          v-for="(food, i) in results"
          :key="food.name"
          type="button"
          class="w-full text-left px-3 py-2 hover:bg-primary-50 transition-colors flex items-baseline justify-between gap-3"
          :class="{ 'bg-primary-50': i === highlighted }"
          @mousedown.prevent="pick(food)"
          @mouseenter="highlighted = i"
        >
          <span class="min-w-0">
            <span class="text-sm text-neutral-800 block truncate">{{ food.name }}</span>
            <span class="text-[11px] text-neutral-400">
              {{ food.group }} · {{ food.kcal }} kcal/100g
              <template v-if="food.portion"> · 1 {{ food.portion.label }} = {{ food.portion.grams }}g</template>
            </span>
          </span>
          <span class="text-[11px] text-neutral-400 whitespace-nowrap flex-shrink-0">
            P {{ food.protein }} · C {{ food.carbs }} · G {{ food.fat }}
          </span>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
export interface FoodHit {
  name: string
  group: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  portion?: { label: string; grams: number }
}

withDefaults(defineProps<{
  modelValue: string
  placeholder?: string
}>(), { placeholder: 'Digite 2+ letras...' })

const emit = defineEmits<{
  'update:modelValue': [string]
  /** Alimento escolhido na lista — traz a composição por 100 g. */
  select: [FoodHit]
}>()

const { apiFetch } = useAuth()

const inputEl = ref<HTMLInputElement | null>(null)
const results = ref<FoodHit[]>([])
const open = ref(false)
const highlighted = ref(0)
const rect = ref({ top: 0, left: 0, width: 0, below: true, space: 320 })
let timer: ReturnType<typeof setTimeout>
let lastQuery = ''

const dropdownStyle = computed(() => {
  const width = Math.max(rect.value.width, 280)
  const base: Record<string, string> = {
    left: `${rect.value.left}px`,
    width: `${width}px`,
    maxHeight: `${Math.min(rect.value.space - 12, 260)}px`,
  }
  if (rect.value.below) base.top = `${rect.value.top}px`
  else base.bottom = `${rect.value.top}px`
  return base
})

/** Mede o input para posicionar a lista, abrindo para cima se faltar espaço. */
function updatePosition() {
  const el = inputEl.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const spaceBelow = window.innerHeight - r.bottom
  const spaceAbove = r.top
  const below = spaceBelow >= 180 || spaceBelow >= spaceAbove

  rect.value = {
    left: Math.max(8, Math.min(r.left, window.innerWidth - Math.max(r.width, 280) - 8)),
    top: below ? r.bottom + 4 : window.innerHeight - r.top + 4,
    width: r.width,
    below,
    space: below ? spaceBelow : spaceAbove,
  }
}

async function search(term: string) {
  const q = term.trim()
  if (q.length < 2) {
    results.value = []
    open.value = false
    return
  }
  if (q === lastQuery) return
  lastQuery = q
  try {
    results.value = await apiFetch<FoodHit[]>(`/api/foods/search?q=${encodeURIComponent(q)}`)
    highlighted.value = 0
    if (results.value.length) {
      updatePosition()
      open.value = true
    } else {
      open.value = false
    }
  } catch {
    results.value = []
    open.value = false
  }
}

function onInput(e: Event) {
  const value = (e.target as HTMLInputElement).value
  emit('update:modelValue', value)
  clearTimeout(timer)
  // Debounce curto: a busca é local, mas evita uma requisição por tecla.
  timer = setTimeout(() => search(value), 150)
}

function onFocus() {
  if (results.value.length) {
    updatePosition()
    open.value = true
  }
}

function onBlur() {
  // Atraso para o clique na sugestão acontecer antes de fechar.
  setTimeout(() => { open.value = false }, 150)
}

function onKeydown(e: KeyboardEvent) {
  if (!open.value || !results.value.length) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    highlighted.value = (highlighted.value + 1) % results.value.length
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    highlighted.value = (highlighted.value - 1 + results.value.length) % results.value.length
  } else if (e.key === 'Enter') {
    e.preventDefault()
    pick(results.value[highlighted.value])
  } else if (e.key === 'Escape') {
    open.value = false
  }
}

function pick(food: FoodHit) {
  emit('update:modelValue', food.name)
  emit('select', food)
  open.value = false
  results.value = []
  lastQuery = food.name
}

// A lista é fixa na viewport: acompanha o scroll do modal e o resize.
function reposition() {
  if (open.value) updatePosition()
}
onMounted(() => {
  window.addEventListener('scroll', reposition, true)
  window.addEventListener('resize', reposition)
})
onUnmounted(() => {
  clearTimeout(timer)
  window.removeEventListener('scroll', reposition, true)
  window.removeEventListener('resize', reposition)
})
</script>
