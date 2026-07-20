interface ConfirmOptions {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

interface ConfirmState extends ConfirmOptions {
  open: boolean
  resolve?: (value: boolean) => void
}

const state = reactive<ConfirmState>({
  open: false,
  title: '',
  message: '',
})

/**
 * Substitui o `confirm()` nativo em ações destrutivas.
 *
 * Uso: `if (await confirm({ title, message, danger: true })) { ... }`
 */
export function useConfirm() {
  function confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      Object.assign(state, options, { open: true, resolve })
    })
  }

  function answer(value: boolean) {
    state.open = false
    state.resolve?.(value)
    state.resolve = undefined
  }

  return { state, confirm, answer }
}
