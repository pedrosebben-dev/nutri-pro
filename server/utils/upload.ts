import { randomUUID } from 'crypto'

/** Limite de tamanho por imagem (evita esgotar disco/memória). */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

interface ValidatedImage {
  /** Extensão segura, derivada do conteúdo real — nunca do nome enviado. */
  ext: 'jpg' | 'png' | 'webp' | 'gif'
  data: Buffer
}

/**
 * Detecta o tipo pela assinatura binária (magic bytes).
 *
 * O `Content-Type` do multipart é escolhido pelo cliente e o nome do arquivo
 * também — confiar em qualquer um dos dois permitiria gravar um `.html`/`.svg`
 * dentro de /uploads e servi-lo na MESMA ORIGEM da aplicação, resultando em
 * XSS armazenado. SVG fica fora de propósito: pode conter <script>.
 */
function sniffImageType(buf: Buffer): ValidatedImage['ext'] | null {
  if (buf.length < 12) return null

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) return 'png'

  // GIF: "GIF8"
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return 'gif'

  // WEBP: "RIFF"…"WEBP"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) return 'webp'

  return null
}

/**
 * Valida um arquivo de imagem vindo de multipart e devolve extensão segura.
 * Lança erro HTTP apropriado quando inválido.
 */
export function validateImage(file: { data: Buffer; filename?: string; type?: string }): ValidatedImage {
  if (!file?.data?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Arquivo vazio.' })
  }
  if (file.data.length > MAX_IMAGE_BYTES) {
    throw createError({
      statusCode: 413,
      statusMessage: `Imagem muito grande. Máximo ${MAX_IMAGE_BYTES / 1024 / 1024}MB.`,
    })
  }

  const ext = sniffImageType(file.data)
  if (!ext) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Arquivo inválido. Envie uma imagem JPG, PNG, WEBP ou GIF.',
    })
  }

  return { ext, data: file.data }
}

/** Nome de arquivo gerado por nós — o nome enviado pelo cliente é descartado. */
export function safeFilename(prefix: string, ext: string) {
  return `${prefix}-${randomUUID()}.${ext}`
}
