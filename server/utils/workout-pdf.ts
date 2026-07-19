import PDFDocument from 'pdfkit'
import type { GeneratedWorkout } from './workout'
import type { Patient, User } from '@prisma/client'

interface PdfOptions {
  workout: GeneratedWorkout
  patient: Patient
  nutritionist: User
  workoutTitle: string
  validUntil?: string | null
}

const GREEN = '#16a34a'
const DARK_GREEN = '#15803d'
const LIGHT_GREEN = '#f0fdf4'
const BORDER_GREEN = '#dcfce7'
const GRAY = '#6b7280'
const DARK = '#111827'
const WHITE = '#ffffff'
const PAGE_W = 595.28
const MARGIN = 40
const CONTENT_W = PAGE_W - MARGIN * 2

export async function generateWorkoutPdf(options: PdfOptions): Promise<Buffer> {
  const { workout, patient, nutritionist, workoutTitle, validUntil } = options

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 0, bufferPages: true })
    const chunks: Buffer[] = []
    doc.on('data', (chunk: Buffer) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    const patientAge = patient.birthDate
      ? Math.floor((Date.now() - new Date(patient.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
      : null

    const goalLabel: Record<string, string> = {
      emagrecimento: 'Emagrecimento', ganho_massa: 'Ganho de Massa',
      manutencao: 'Manutenção', saude: 'Saúde Geral',
    }
    const activityLabel: Record<string, string> = {
      sedentario: 'Sedentário', leve: 'Leve', moderado: 'Moderado',
      intenso: 'Intenso', muito_intenso: 'Muito Intenso',
    }
    const bmi = (patient.weight / Math.pow(patient.height / 100, 2)).toFixed(1)

    let y = 0
    let cx = MARGIN + 8

    // ── HEADER ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, PAGE_W, 80).fill(DARK_GREEN)
    doc.fontSize(20).font('Helvetica-Bold').fillColor(WHITE)
      .text('NutriPro', MARGIN, 22, { lineBreak: false })
    doc.fontSize(10).font('Helvetica').fillColor('#bbf7d0')
      .text(`Emitido em ${new Date().toLocaleDateString('pt-BR')}`, MARGIN, 46, { lineBreak: false })
    if (nutritionist.crn) {
      doc.text(nutritionist.crn, MARGIN, 58, { lineBreak: false })
    }
    doc.fontSize(16).font('Helvetica-Bold').fillColor(WHITE)
      .text(workoutTitle, PAGE_W / 2, 22, { width: PAGE_W / 2 - MARGIN, align: 'right', lineBreak: false })
    if (validUntil) {
      doc.fontSize(9).font('Helvetica').fillColor('#bbf7d0')
        .text(`Válido até: ${new Date(validUntil).toLocaleDateString('pt-BR')}`, PAGE_W / 2, 44, { width: PAGE_W / 2 - MARGIN, align: 'right', lineBreak: false })
    }
    y = 80

    // ── PATIENT INFO ────────────────────────────────────────────────────────
    doc.rect(0, y, PAGE_W, 72).fill(LIGHT_GREEN)
    doc.rect(0, y + 71, PAGE_W, 1).fill(BORDER_GREEN)
    doc.fontSize(13).font('Helvetica-Bold').fillColor(DARK)
      .text(patient.name, MARGIN, y + 12)
    if (patientAge) {
      doc.fontSize(9).font('Helvetica').fillColor(GRAY)
        .text(`${patientAge} anos${patient.gender ? ' • ' + patient.gender : ''}`, MARGIN, y + 29)
    }

    const stats = [
      { label: 'Peso', value: `${patient.weight}kg` },
      { label: 'Altura', value: `${patient.height}cm` },
      { label: 'IMC', value: bmi },
      { label: 'Objetivo', value: goalLabel[patient.goal] || patient.goal },
      { label: 'Atividade', value: activityLabel[patient.activityLevel] || patient.activityLevel },
    ]
    const boxW = 88
    const startX = PAGE_W - MARGIN - stats.length * (boxW + 6) + 6
    stats.forEach((s, i) => {
      const bx = startX + i * (boxW + 6)
      doc.roundedRect(bx, y + 10, boxW, 50, 6).fill(WHITE)
      doc.rect(bx, y + 10, boxW, 50).stroke(BORDER_GREEN)
      doc.fontSize(11).font('Helvetica-Bold').fillColor(DARK_GREEN)
        .text(s.value, bx, y + 20, { width: boxW, align: 'center', lineBreak: false })
      doc.fontSize(8).font('Helvetica').fillColor(GRAY)
        .text(s.label, bx, y + 36, { width: boxW, align: 'center', lineBreak: false })
    })
    y += 72

    // ── OVERVIEW (dias/semana, split) ────────────────────────────────────────
    y += 12
    const overview = [
      { label: 'Dias / semana', value: `${workout.daysPerWeek}`, color: GREEN },
      { label: 'Divisão', value: workout.split || '—', color: '#1d4ed8' },
      { label: 'Nº de treinos', value: `${workout.days?.length ?? 0}`, color: '#7c3aed' },
    ]
    const oboxW = (CONTENT_W - 12) / 3
    overview.forEach((m, i) => {
      const bx = MARGIN + i * (oboxW + 6)
      doc.roundedRect(bx, y, oboxW, 52, 6).fill('#f9fafb')
      doc.fontSize(15).font('Helvetica-Bold').fillColor(m.color)
        .text(m.value, bx + 6, y + 12, { width: oboxW - 12, align: 'center', lineBreak: false })
      doc.fontSize(8).font('Helvetica-Bold').fillColor(GRAY)
        .text(m.label, bx, y + 36, { width: oboxW, align: 'center', lineBreak: false })
    })
    y += 64

    // ── SECTION LABEL helper ─────────────────────────────────────────────────
    const sectionLabel = (title: string) => {
      if (y > 760) { doc.addPage(); y = MARGIN }
      doc.rect(MARGIN, y, CONTENT_W, 22).fill(LIGHT_GREEN)
      doc.rect(MARGIN, y + 21, CONTENT_W, 1).fill(BORDER_GREEN)
      doc.fontSize(10).font('Helvetica-Bold').fillColor(DARK_GREEN)
        .text(title, MARGIN + 8, y + 6)
      y += 28
    }

    // ── OBJECTIVE ────────────────────────────────────────────────────────────
    if (workout.objective) {
      sectionLabel('Objetivo do Treino')
      const objText = workout.objective
      const objH = doc.heightOfString(objText, { width: CONTENT_W - 16, fontSize: 9 }) + 16
      doc.rect(MARGIN, y, CONTENT_W, objH).fill('#fafafa')
      doc.rect(MARGIN, y, 3, objH).fill(GREEN)
      doc.fontSize(9).font('Helvetica').fillColor('#374151')
        .text(objText, MARGIN + 12, y + 8, { width: CONTENT_W - 16 })
      y += objH + 10
    }

    // ── TRAINING DAYS ────────────────────────────────────────────────────────
    sectionLabel('Divisão de Treinos')

    ;(workout.days || []).forEach(day => {
      if (y > 700) { doc.addPage(); y = MARGIN }

      // Day header
      const dayHeaderH = 24
      doc.rect(MARGIN, y, CONTENT_W, dayHeaderH).fill(LIGHT_GREEN)
      doc.fontSize(10).font('Helvetica-Bold').fillColor(DARK_GREEN)
        .text(`${day.name}`, MARGIN + 8, y + 7, { lineBreak: false })
      doc.fontSize(9).font('Helvetica-Bold').fillColor(GREEN)
        .text(day.focus || '', MARGIN, y + 8, { width: CONTENT_W - 8, align: 'right', lineBreak: false })
      y += dayHeaderH

      // Table header
      const cols = [210, 55, 70, 70, CONTENT_W - 405 - 16]
      const headers = ['Exercício', 'Séries', 'Repetições', 'Descanso', 'Obs']
      doc.rect(MARGIN, y, CONTENT_W, 18).fill('#f9fafb')
      cx = MARGIN + 8
      headers.forEach((h, i) => {
        doc.fontSize(8).font('Helvetica-Bold').fillColor(GRAY)
          .text(h, cx, y + 5, { width: cols[i], lineBreak: false, align: i === 0 ? 'left' : (i === 4 ? 'left' : 'center') })
        cx += cols[i]
      })
      y += 18

      const startBlockY = y
      // Table rows
      ;(day.exercises || []).forEach((ex, ei) => {
        if (y > 780) { doc.addPage(); y = MARGIN }
        doc.rect(MARGIN, y, CONTENT_W, 18).fill(ei % 2 === 0 ? WHITE : '#fafafa')
        cx = MARGIN + 8
        const cells = [ex.name, ex.sets, ex.reps, ex.rest, ex.notes || '—']
        cells.forEach((cell, i) => {
          doc.fontSize(8).font('Helvetica').fillColor(DARK)
            .text(cell ?? '—', cx, y + 5, { width: cols[i], lineBreak: false, align: i === 0 ? 'left' : (i === 4 ? 'left' : 'center') })
          cx += cols[i]
        })
        y += 18
      })

      // Day-level note
      if (day.notes) {
        if (y > 780) { doc.addPage(); y = MARGIN }
        const nH = doc.heightOfString(day.notes, { width: CONTENT_W - 20, fontSize: 8 }) + 10
        doc.rect(MARGIN, y, CONTENT_W, nH).fill('#fffbeb')
        doc.fontSize(8).font('Helvetica-Oblique').fillColor('#92400e')
          .text(day.notes, MARGIN + 10, y + 5, { width: CONTENT_W - 20 })
        y += nH
      }

      // Border around day block
      doc.rect(MARGIN, startBlockY - 18, CONTENT_W, y - startBlockY + 18).stroke(BORDER_GREEN)
      y += 8
    })

    // ── WARMUP / CARDIO / PROGRESSION ────────────────────────────────────────
    const infoBlock = (label: string, text: string, bg: string, accent: string, labelColor: string, textColor: string) => {
      if (!text) return
      if (y > 760) { doc.addPage(); y = MARGIN }
      const h = doc.heightOfString(text, { width: CONTENT_W - 20, fontSize: 9 }) + 24
      doc.rect(MARGIN, y, CONTENT_W, h).fill(bg)
      doc.rect(MARGIN, y, 3, h).fill(accent)
      doc.fontSize(9).font('Helvetica-Bold').fillColor(labelColor).text(label, MARGIN + 12, y + 6, { lineBreak: false })
      doc.fontSize(9).font('Helvetica').fillColor(textColor).text(text, MARGIN + 12, y + 18, { width: CONTENT_W - 20 })
      y += h + 8
    }

    if (workout.warmup) infoBlock('Aquecimento', workout.warmup, '#eff6ff', '#3b82f6', '#1d4ed8', '#374151')
    if (workout.cardio) infoBlock('Cardio / Aeróbico', workout.cardio, '#f0fdf4', GREEN, DARK_GREEN, '#374151')
    if (workout.progression) infoBlock('Progressão de Carga', workout.progression, '#faf5ff', '#7c3aed', '#6d28d9', '#374151')
    if (workout.generalNotes) infoBlock('Observações', workout.generalNotes, '#fefce8', '#f59e0b', '#92400e', '#78350f')

    // ── FOOTER ───────────────────────────────────────────────────────────────
    const footerY = 800
    doc.rect(0, footerY, PAGE_W, 41.89).fill('#f9fafb')
    doc.rect(0, footerY, PAGE_W, 1).fill('#e5e7eb')
    doc.fontSize(10).font('Helvetica-Bold').fillColor(DARK).text(nutritionist.name, MARGIN, footerY + 8, { lineBreak: false })
    if (nutritionist.crn) {
      doc.fontSize(8).font('Helvetica').fillColor(GRAY).text(nutritionist.crn, MARGIN, footerY + 22, { lineBreak: false })
    }
    doc.fontSize(8).font('Helvetica').fillColor(GRAY)
      .text('NutriPro — Plataforma de Nutrição', 0, footerY + 16, { width: PAGE_W - MARGIN, align: 'right', lineBreak: false })

    doc.end()
  })
}
