<template>
  <!-- Toasts — topo/direita, cor sólida: no canto inferior e em branco passavam despercebidos -->
  <div class="fixed top-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:top-6 z-[120] flex flex-col items-center sm:items-end gap-2.5 pointer-events-none">
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto w-full sm:w-auto sm:min-w-[320px] sm:max-w-md flex items-center gap-3 rounded-xl pl-3 pr-2 py-3 shadow-2xl ring-1 ring-black/5 text-white"
        :class="{
          'bg-primary-600': t.type === 'success',
          'bg-red-600': t.type === 'error',
          'bg-slate-800': t.type === 'info',
        }"
        role="status"
        aria-live="polite"
      >
        <div class="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
          <i
            class="pi"
            :class="{
              'pi-check': t.type === 'success',
              'pi-exclamation-triangle': t.type === 'error',
              'pi-info-circle': t.type === 'info',
            }"
            style="font-size:0.9rem"
          ></i>
        </div>
        <span class="flex-1 text-sm font-medium leading-snug">{{ t.message }}</span>
        <button
          @click="dismiss(t.id)"
          class="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/20 transition-colors"
          aria-label="Fechar"
        >
          <i class="pi pi-times" style="font-size:0.7rem"></i>
        </button>
      </div>
    </TransitionGroup>
  </div>

  <!-- Confirm dialog -->
  <div
    v-if="state.open"
    class="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
    @click.self="answer(false)"
  >
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-sm" role="alertdialog">
      <div class="p-6">
        <div
          class="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
          :class="state.danger ? 'bg-red-50' : 'bg-primary-50'"
        >
          <i
            class="pi"
            :class="state.danger ? 'pi-exclamation-triangle text-red-500' : 'pi-question-circle text-primary-600'"
            style="font-size:1.1rem"
          ></i>
        </div>
        <h3 class="text-base font-bold text-neutral-900 mb-1">{{ state.title }}</h3>
        <p class="text-sm text-neutral-500">{{ state.message }}</p>
      </div>
      <div class="px-6 pb-6 flex gap-3">
        <button @click="answer(false)" class="btn-secondary flex-1">
          {{ state.cancelLabel || 'Cancelar' }}
        </button>
        <button
          @click="answer(true)"
          class="flex-1"
          :class="state.danger ? 'btn-danger' : 'btn-primary'"
        >
          {{ state.confirmLabel || 'Confirmar' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { toasts, dismiss } = useToast()
const { state, answer } = useConfirm()
</script>

<style scoped>
.toast-enter-active {
  transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
  position: absolute;
}
.toast-move {
  transition: transform 0.25s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-12px) scale(0.96);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}
</style>
