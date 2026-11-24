// Agregação dos módulos com vídeos curados (1 seed por módulo).
// A importação na página Aulas usa SEMPRE esta lista — adicionar um novo
// módulo curado (mod4, mod5, …) é criar o arquivo em lessonVideos/ e
// incluí-lo aqui; o botão "Importar vídeos (aulas curadas)" passa a
// cobri-lo automaticamente (idempotente).

import { MODULE1_VIDEO_LESSONS } from './mod1.js';
import { MODULE2_VIDEO_LESSONS } from './mod2.js';
import { MODULE3_VIDEO_LESSONS } from './mod3.js';

export { MODULE1_VIDEO_LESSONS, MODULE2_VIDEO_LESSONS, MODULE3_VIDEO_LESSONS };

export const ALL_CURATED_VIDEO_LESSONS = [
  ...MODULE1_VIDEO_LESSONS,
  ...MODULE2_VIDEO_LESSONS,
  ...MODULE3_VIDEO_LESSONS,
];
