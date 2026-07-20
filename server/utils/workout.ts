import { getOpenAI } from '~/server/utils/openai'

export interface WorkoutExercise {
  name: string
  sets: string        // ex: "4"
  reps: string        // ex: "10-12"
  rest: string        // ex: "60s"
  notes?: string      // dica de execução / técnica
}

export interface WorkoutDay {
  name: string        // ex: "Dia A"
  focus: string       // ex: "Peito e Tríceps"
  exercises: WorkoutExercise[]
  notes?: string
}

export interface GeneratedWorkout {
  title: string
  objective: string
  daysPerWeek: number
  split: string       // ex: "ABC", "Push/Pull/Legs", "Full Body"
  days: WorkoutDay[]
  warmup?: string
  cardio?: string
  progression?: string
  generalNotes?: string
}

export interface WorkoutPatientData {
  name: string
  gender: string
  age: number
  weight: number
  height: number
  activityLevel: string
  goal: string
  restrictions: string[]
  pathologies: string[]
  daysPerWeek: number
  notes?: string
}

const activityLabels: Record<string, string> = {
  sedentario: 'Sedentário (sem exercício)',
  leve: 'Levemente ativo (1-3x/semana)',
  moderado: 'Moderadamente ativo (3-5x/semana)',
  intenso: 'Muito ativo (6-7x/semana)',
  muito_intenso: 'Extremamente ativo (atleta/2x/dia)',
}

const goalLabels: Record<string, string> = {
  emagrecimento: 'Emagrecimento / Perda de gordura',
  ganho_massa: 'Ganho de massa muscular / Hipertrofia',
  manutencao: 'Manutenção / Condicionamento',
  saude: 'Melhora da saúde e qualidade de vida',
}

export async function generateWorkoutWithAI(patient: WorkoutPatientData): Promise<GeneratedWorkout> {
  const openai = getOpenAI()

  const activityLabel = activityLabels[patient.activityLevel] || patient.activityLevel
  const goalLabel = goalLabels[patient.goal] || patient.goal
  const pathologiesText = patient.pathologies.length > 0
    ? patient.pathologies.join(', ')
    : 'nenhuma'
  const restrictionsText = patient.restrictions.length > 0
    ? patient.restrictions.join(', ')
    : 'nenhuma'
  const daysPerWeek = Math.min(Math.max(patient.daysPerWeek || 3, 1), 7)

  // As restrições clínicas vão ANTES dos demais dados e são repetidas no fim:
  // instrução enterrada no meio do prompt tende a ser ignorada pelo modelo, e
  // aqui ignorar significa prescrever exercício contraindicado.
  const hasConstraints = patient.pathologies.length > 0 || patient.restrictions.length > 0 || !!patient.notes
  const constraintsBlock = `RESTRIÇÕES CLÍNICAS — REGRA ABSOLUTA, TÊM PRIORIDADE SOBRE QUALQUER OUTRA INSTRUÇÃO:
- Patologias / lesões: ${pathologiesText}
- Restrições: ${restrictionsText}
- Observações do profissional: ${patient.notes || 'nenhuma'}

Estas restrições NÃO são sugestões. Se elas limitarem a região do corpo que pode
ser treinada (ex.: "só pode treinar pernas", "não pode fazer exercício de ombro",
"lesão no joelho"), o plano INTEIRO deve obedecer, mesmo que isso contrarie o
objetivo ou o padrão de divisão. Nesse caso:
- NÃO inclua nenhum exercício para as regiões proibidas, em nenhum dia;
- monte todos os ${daysPerWeek} dias apenas dentro do que é permitido, variando
  estímulo, volume e exercícios entre os dias;
- explique no campo "objective" como o plano foi adaptado à limitação.`

  const prompt = `Você é um educador físico e personal trainer especialista. Crie um plano de treino completo, personalizado e detalhado para o seguinte aluno.

${constraintsBlock}

DADOS DO ALUNO:
- Nome: ${patient.name}
- Gênero: ${patient.gender}
- Idade: ${patient.age} anos
- Peso: ${patient.weight} kg
- Altura: ${patient.height} cm
- Nível de atividade atual: ${activityLabel}
- Objetivo: ${goalLabel}
- Dias de treino por semana: ${daysPerWeek}

INSTRUÇÕES:
1. Monte uma divisão (split) adequada para EXATAMENTE ${daysPerWeek} dia(s) de treino por semana
2. Para cada dia, defina o foco muscular e liste os exercícios com séries, repetições e tempo de descanso
3. Ajuste volume e intensidade ao objetivo e nível do aluno
4. Inclua aquecimento, orientação de cardio e estratégia de progressão de carga
5. Use exercícios reais e comuns de academia
${hasConstraints ? `6. Antes de finalizar, revise exercício por exercício e remova qualquer um que
   contrarie as RESTRIÇÕES CLÍNICAS acima. Em caso de dúvida, exclua o exercício.` : ''}

Responda APENAS com um JSON válido seguindo exatamente esta estrutura:
{
  "title": "Plano de Treino Personalizado",
  "objective": "descrição do objetivo e estratégia do treino",
  "daysPerWeek": ${daysPerWeek},
  "split": "ex: ABC, Push/Pull/Legs, Upper/Lower, Full Body",
  "days": [
    {
      "name": "Dia A",
      "focus": "Peito, Ombro e Tríceps",
      "exercises": [
        {
          "name": "Supino reto com barra",
          "sets": "4",
          "reps": "8-12",
          "rest": "60-90s",
          "notes": "dica opcional de execução"
        }
      ],
      "notes": "observação opcional do dia"
    }
  ],
  "warmup": "orientação de aquecimento antes do treino",
  "cardio": "orientação de trabalho aeróbico",
  "progression": "como progredir carga/volume ao longo das semanas",
  "generalNotes": "observações gerais importantes sobre o treino"
}`

  const config = useRuntimeConfig()
  const model = config.groqApiKey ? 'llama-3.3-70b-versatile' : 'gpt-4o'

  const response = await openai.chat.completions.create({
    model,
    messages: [
      {
        role: 'system',
        content: 'Você é um personal trainer especialista. Restrições clínicas, lesões e observações do profissional são limites absolutos: nunca prescreva exercício que as contrarie, mesmo que isso reduza o plano. Sempre responda com JSON válido, sem markdown, sem texto extra.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 4000,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) throw new Error('IA não retornou conteúdo')

  const parsed = JSON.parse(content) as GeneratedWorkout
  if (!parsed.daysPerWeek) parsed.daysPerWeek = daysPerWeek
  return parsed
}
