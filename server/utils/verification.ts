import { randomInt } from 'crypto'

/** Quantas tentativas erradas um código aceita antes de ser invalidado. */
export const MAX_CODE_ATTEMPTS = 5

/** Validade do código, em minutos. */
export const CODE_TTL_MINUTES = 10

/**
 * Gera um código numérico de 6 dígitos usando CSPRNG.
 *
 * `Math.random()` NÃO serve aqui: o PRNG do V8 é reconstruível a partir de
 * poucas saídas, o que permitiria prever códigos de outros usuários.
 */
export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0')
}

export function codeExpiry(): Date {
  return new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000)
}
