// Every piece of copy that touches what the product claims, in one place.
//
// This wording follows docs/ux-brief.md §2, which goes beyond docs/claims.md.
// The team chose to demo it; before anything is shown publicly it needs a
// decision record signed by both pairs, or a switch back to the claims.md
// wording here. Nothing outside this file may name dyslexia or give a level.

import { defineStrings } from './index.tsx'

export const useClaims = defineStrings('claims', {
  pt: {
    footer: 'Ferramenta de triagem — não substitui avaliação clínica.',
    notDiagnosis: 'Isto não é um diagnóstico.',
    elevatedHeadline: 'Encontramos sinais de dificuldade na leitura que merecem uma avaliação profissional.',
    elevatedSub:
      'Isto não é um diagnóstico. Dificuldades como essa podem ter várias causas (dislexia, visão, atenção, linguagem ou falta de oportunidade de aprender), e só um profissional pode diferenciá-las.',
    lowHeadline: 'A leitura ficou dentro do esperado nesta triagem.',
    lowSub: 'Se as dificuldades continuarem no dia a dia, vale conversar com um profissional mesmo assim.',
    inconclusiveHeadline: 'Não conseguimos medir bem desta vez.',
    inconclusiveRetry: 'Refazer',
    inconclusiveVoiceOnly: 'Continuar só com voz',
    levelLow: 'Baixo',
    levelElevated: 'Elevado',
    levelInconclusive: 'Inconclusivo',
    gazeExplainer: 'O olhar mostra onde a leitura trava, porque o cérebro demora mais para decodificar.',
    provisionalBand: 'Faixa de referência provisória (literatura). Normas para o português do Brasil ainda estão sendo construídas.',
  },
  en: {
    footer: 'Screening tool — does not replace a clinical evaluation.',
    notDiagnosis: 'This is not a diagnosis.',
    elevatedHeadline: 'We found signs of reading difficulty that deserve a professional evaluation.',
    elevatedSub:
      'This is not a diagnosis. Difficulties like these can have several causes (dyslexia, vision, attention, language, or lack of opportunity to learn), and only a professional can tell them apart.',
    lowHeadline: 'Reading was within the expected range in this screening.',
    lowSub: 'If difficulties continue in daily life, it is still worth talking to a professional.',
    inconclusiveHeadline: 'We could not measure well this time.',
    inconclusiveRetry: 'Try again',
    inconclusiveVoiceOnly: 'Continue with voice only',
    levelLow: 'Low',
    levelElevated: 'Elevated',
    levelInconclusive: 'Inconclusive',
    gazeExplainer: 'The eyes show where reading gets stuck, because the brain takes longer to decode.',
    provisionalBand: 'Provisional reference band (literature). Norms for Brazilian Portuguese are still being built.',
  },
})
