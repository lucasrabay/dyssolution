// Every piece of copy that touches what the product claims, in one place.
//
// Wording from decision 0007 (docs/decisions/0007-dyslexia-screening-prototype.md):
// a screening prototype for dyslexia that lists the indicators a reading
// showed. No level, score, percentage or probability; "inconclusivo" is never
// a result; a clean session never reassures. 0007 is still "proposed": the
// replacement of docs/claims.md waits for one reviewer from each pair.
// Nothing outside this file may name dyslexia.

import { defineStrings, type Strings } from './index.tsx'

type ClaimKey =
  | 'productKind'
  | 'footer'
  | 'notDiagnosis'
  | 'indicatorsHeadline'
  | 'severalAgree'
  | 'causesSub'
  | 'recommendation'
  | 'noneHeadline'
  | 'noneSub'
  | 'unmeasurableHeadline'
  | 'retry'
  | 'voiceOnly'
  | 'gazeExplainer'
  | 'provisionalBand'
  | 'clinicReferral'

export const CLAIMS: Strings<ClaimKey> = {
  pt: {
    productKind: 'Triagem de dislexia · protótipo em validação',
    footer: 'Ferramenta de triagem em validação. Não substitui avaliação clínica.',
    notDiagnosis: 'Isto não é um diagnóstico.',
    indicatorsHeadline: 'Esta leitura apresentou indicadores associados à dislexia.',
    severalAgree: 'Vários indicadores apontaram na mesma direção.',
    causesSub:
      'Isto não é um diagnóstico. Dificuldades como essa podem ter várias causas (dislexia, visão, atenção, linguagem ou falta de oportunidade de aprender), e só um profissional pode diferenciá-las.',
    recommendation: 'Recomendamos uma avaliação com fonoaudiólogo ou psicólogo. Converse também com a escola.',
    noneHeadline: 'Esta leitura não apresentou indicadores associados à dislexia.',
    noneSub: 'Se a leitura continuar preocupando, procure a escola ou um profissional.',
    unmeasurableHeadline: 'Não foi possível medir esta leitura.',
    retry: 'Refazer',
    voiceOnly: 'Continuar só com voz',
    gazeExplainer: 'O olhar mostra onde a leitura trava, porque o cérebro demora mais para decodificar.',
    provisionalBand: 'Referências provisórias, da literatura. Normas para o português do Brasil ainda estão sendo construídas.',
    clinicReferral:
      'Triagem de dislexia (protótipo em validação): a leitura apresentou indicadores associados à dislexia ({indicators}). Sugere-se avaliação fonoaudiológica e psicológica/neuropsicológica. Não constitui diagnóstico.',
  },
  en: {
    productKind: 'Dyslexia screening · prototype in validation',
    footer: 'Screening tool in validation. Does not replace a clinical evaluation.',
    notDiagnosis: 'This is not a diagnosis.',
    indicatorsHeadline: 'This reading showed indicators associated with dyslexia.',
    severalAgree: 'Several indicators pointed the same way.',
    causesSub:
      'This is not a diagnosis. Difficulties like these can have several causes (dyslexia, vision, attention, language, or lack of opportunity to learn), and only a professional can tell them apart.',
    recommendation: 'We recommend an assessment with a speech-language therapist or a psychologist. Talk to the school as well.',
    noneHeadline: 'This reading showed no indicators associated with dyslexia.',
    noneSub: 'If reading keeps worrying you, talk to the school or a professional.',
    unmeasurableHeadline: 'This reading could not be measured.',
    retry: 'Try again',
    voiceOnly: 'Continue with voice only',
    gazeExplainer: 'The eyes show where reading gets stuck, because the brain takes longer to decode.',
    provisionalBand: 'Provisional references, from the literature. Norms for Brazilian Portuguese are still being built.',
    clinicReferral:
      'Dyslexia screening (prototype in validation): the reading showed indicators associated with dyslexia ({indicators}). A speech-language and psychological/neuropsychological assessment is suggested. Not a diagnosis.',
  },
}

export type Claims = Record<ClaimKey, string>

export const useClaims = defineStrings('claims', CLAIMS)
