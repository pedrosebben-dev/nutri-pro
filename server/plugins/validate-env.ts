/**
 * Validação de ambiente no boot do servidor.
 *
 * Antes existia um fallback `'change-me-in-production'` para o JWT_SECRET: se a
 * variável sumisse em produção, a aplicação continuaria de pé assinando tokens
 * com um segredo público — qualquer pessoa poderia forjar um token válido para
 * qualquer usuário. É preferível não subir a subir inseguro.
 */
export default defineNitroPlugin(() => {
  const config = useRuntimeConfig()
  const secret = (config.jwtSecret as string) || ''

  const problems: string[] = []

  if (!secret) {
    problems.push('JWT_SECRET não está definido.')
  } else if (secret.length < 32) {
    problems.push('JWT_SECRET é curto demais (use ao menos 32 caracteres).')
  } else if (secret === 'change-me-in-production') {
    problems.push('JWT_SECRET está com o valor de exemplo.')
  }

  if (problems.length) {
    const message = `\n[NutriPro] Configuração insegura — servidor não iniciado:\n` +
      problems.map(p => `  ✗ ${p}`).join('\n') +
      `\n\nDefina JWT_SECRET no .env (ex.: openssl rand -hex 32).\n`
    // Falha alto e cedo — não deixa subir num estado forjável.
    throw new Error(message)
  }
})
