// A mesma regra de origem e deduplicação é usada no cliente e nas automações.
export {
  academicScoreKey,
  academicScoreOrigin,
  createAcademicScoreOriginIndex,
  deduplicateAcademicScores,
  partitionAcademicScores,
} from '../../base44/shared/academicScoreScope.js';
