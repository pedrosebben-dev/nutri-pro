<template>
  <!-- Toasts -->
  <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none max-w-[calc(100vw-2rem)] sm:max-w-sm">
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex items-start gap-2.5 rounded-xl px-4 py-3 shadow-lg border text-sm"
        :class="{
          'bg-white border-primary-200 text-neutral-800': t.type === 'success',
          'bg-white border-red-200 text-neutral-800': t.type === 'error',
          'bg-white border-neutral-200 text-neutral-800': t.type === 'info',
        }"
        role="status"
      >
        <i
          class="pi mt-0.5 flex-shrink-0"
          :class="{
            'pi-check-circle text-primary-600': t.type === 'success',
            'pi-times-circle text-red-500': t.type === 'error',
            'pi-info-circle text-neutral-400': t.type === 'info',
          }"
          style="font-size:0.85rem"
        ></i>
        <span class="flex-1">{{ t.message }}</span>
        <button @click="dismiss(t.id)" class="text-neutral-300 hover:text-neutral-500 flex-shrink-0">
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
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(20px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
