// Seeds de TC e de Psicanálise ficam separados: o importador deve sempre
// selecionar pelo curso ativo, nunca usar o catálogo de TC como fallback.
//
// Módulo 1 de TC: sem seed curado. Os vídeos curados do Módulo 1 foram
// removidos para restaurar o estado anterior à importação (commit 5596f21),
// quando o Módulo 1 não tinha vídeos curados — apenas os registros que o
// professor cadastrou manualmente. Assim a importação não cria nem
// substitui aulas do Módulo 1. Os Módulos 2 a 10 permanecem inalterados.

import { MODULE2_VIDEO_LESSONS } from './mod2.js';
import { MODULE3_VIDEO_LESSONS } from './mod3.js';
import { MODULE4_VIDEO_LESSONS } from './mod4.js';
import { MODULE5_VIDEO_LESSONS } from './mod5.js';
import { MODULE6_VIDEO_LESSONS } from './mod6.js';
import { MODULE7_VIDEO_LESSONS } from './mod7.js';
import { MODULE8_VIDEO_LESSONS } from './mod8.js';
import { MODULE9_VIDEO_LESSONS } from './mod9.js';
import { MODULE10_VIDEO_LESSONS } from './mod10.js';
import { PSYCHOANALYSIS_VIDEO_LESSONS } from './psicanalise.js';

export {
  MODULE2_VIDEO_LESSONS,
  MODULE3_VIDEO_LESSONS,
  MODULE4_VIDEO_LESSONS,
  MODULE5_VIDEO_LESSONS,
  MODULE6_VIDEO_LESSONS,
  MODULE7_VIDEO_LESSONS,
  MODULE8_VIDEO_LESSONS,
  MODULE9_VIDEO_LESSONS,
  MODULE10_VIDEO_LESSONS,
  PSYCHOANALYSIS_VIDEO_LESSONS,
};

export const ALL_CURATED_VIDEO_LESSONS = [
  ...MODULE2_VIDEO_LESSONS,
  ...MODULE3_VIDEO_LESSONS,
  ...MODULE4_VIDEO_LESSONS,
  ...MODULE5_VIDEO_LESSONS,
  ...MODULE6_VIDEO_LESSONS,
  ...MODULE7_VIDEO_LESSONS,
  ...MODULE8_VIDEO_LESSONS,
  ...MODULE9_VIDEO_LESSONS,
  ...MODULE10_VIDEO_LESSONS,
];

const CURATED_BY_COURSE = {
  tcc: ALL_CURATED_VIDEO_LESSONS,
  psicanalise: PSYCHOANALYSIS_VIDEO_LESSONS,
};

/** Sem seed para um curso, retornar lista vazia — nunca o seed de TC. */
export function getCuratedVideoLessons(course) {
  const key = String(course || '').trim().toLowerCase();
  return Object.hasOwn(CURATED_BY_COURSE, key) ? CURATED_BY_COURSE[key] : [];
}
