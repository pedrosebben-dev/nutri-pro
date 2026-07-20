import { safeFilename } from '~/server/utils/upload'

/**
 * Upload de imagens para o Supabase Storage.
 *
 * Antes os arquivos eram gravados em `public/uploads` via fs.writeFile. Isso
 * funciona no dev, mas quebra em produção na Vercel: o filesystem é read-only
 * (só /tmp grava) e `public/` é congelado no build — as imagens sumiriam a cada
 * deploy, além do upload estourar EROFS.
 */

const BUCKET = 'uploads'

function storageConfig() {
  const config = useRuntimeConfig()
  const url = (config.supabaseUrl as string) || ''
  const key = (config.supabaseServiceKey as string) || ''
  return { url: url.replace(/\/$/, ''), key }
}

export function isStorageConfigured() {
  const { url, key } = storageConfig()
  return Boolean(url && key)
}

/**
 * Envia o arquivo e devolve a URL pública.
 * `prefix` vira a pasta dentro do bucket (ex.: "patients", "logos").
 */
export async function uploadImage(prefix: string, ext: string, data: Buffer, contentType: string): Promise<string> {
  const { url, key } = storageConfig()
  if (!url || !key) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Armazenamento de imagens não configurado. Defina SUPABASE_URL e SUPABASE_SERVICE_KEY.',
    })
  }

  const path = `${prefix}/${safeFilename(prefix, ext)}`
  const endpoint = `${url}/storage/v1/object/${BUCKET}/${path}`

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      apikey: key,
      'Content-Type': contentType,
      'x-upsert': 'true',
      'cache-control': 'max-age=31536000',
    },
    body: new Uint8Array(data),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    console.error('[storage] upload falhou:', res.status, detail)
    throw createError({ statusCode: 502, statusMessage: 'Falha ao enviar a imagem. Tente novamente.' })
  }

  return `${url}/storage/v1/object/public/${BUCKET}/${path}`
}

/** Remove uma imagem enviada anteriormente (ignora falhas — é limpeza). */
export async function deleteImage(publicUrl?: string | null) {
  if (!publicUrl) return
  const { url, key } = storageConfig()
  if (!url || !key) return

  const marker = `/storage/v1/object/public/${BUCKET}/`
  const idx = publicUrl.indexOf(marker)
  if (idx === -1) return // URL antiga (local) — nada a fazer

  const path = publicUrl.slice(idx + marker.length)
  try {
    await fetch(`${url}/storage/v1/object/${BUCKET}/${path}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${key}`, apikey: key },
    })
  } catch (err) {
    console.error('[storage] falha ao remover imagem antiga:', err)
  }
}

/** Content-Type a partir da extensão validada. */
export function contentTypeFor(ext: string) {
  return ({ jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' } as Record<string, string>)[ext]
    || 'application/octet-stream'
}
