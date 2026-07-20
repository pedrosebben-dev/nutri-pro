/**
 * Escapa texto que será interpolado em HTML de e-mail.
 *
 * Nome do paciente, nome do profissional e a mensagem personalizada são
 * conteúdo livre — sem escapar, seria possível injetar markup/links no e-mail
 * que o paciente recebe (phishing saindo de um remetente confiável).
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
