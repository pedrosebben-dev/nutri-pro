import type { H3Event } from 'h3'

interface Bucket {
  count: number
  resetAt: number
}

/**
 * Rate limiter em memória (por processo).
 *
 * Suficiente para travar força bruta de senha/código num servidor Node normal.
 * Em ambiente serverless com várias instâncias o limite passa a ser por
 * instância — se for escalar assim, trocar por Redis/Upstash.
 */
const buckets = new Map<string, Bucket>()

// Limpeza periódica para a Map não crescer sem limite.
let lastSweep = Date.now()
function sweep(now: number) {
  if (now - lastSweep < 60_000) return
  lastSweep = now
  for (const [key, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(key)
  }
}

export function clientIp(event: H3Event): string {
  const fwd = getRequestHeader(event, 'x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return getRequestHeader(event, 'x-real-ip')
    || event.node.req.socket?.remoteAddress
    || 'unknown'
}

/**
 * Consome 1 tentativa do bucket `key`. Lança 429 ao estourar o limite.
 *
 * @param limit  tentativas permitidas dentro da janela
 * @param windowMs  tamanho da janela, em ms
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  sweep(now)

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return
  }

  bucket.count++
  if (bucket.count > limit) {
    const retryAfter = Math.ceil((bucket.resetAt - now) / 1000)
    throw createError({
      statusCode: 429,
      statusMessage: `Muitas tentativas. Tente novamente em ${retryAfter}s.`,
      data: { retryAfter },
    })
  }
}

/** Zera o bucket — usar após uma autenticação bem-sucedida. */
export function resetRateLimit(key: string) {
  buckets.delete(key)
}
