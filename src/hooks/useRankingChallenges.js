import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterByParentIds, filterCourseRecords } from '@/lib/courseScope';

// Respostas não são filtradas pelo próprio campo course: o desafio pai define
// sua origem, inclusive quando uma resposta antiga foi carimbada incorretamente.
export default function useRankingChallenges(course = null) {
  const { data: dailyChallenges = [], isLoading: loadingChallenges, error: challengesError } = useQuery({
    queryKey: ['ranking-challenge-definitions', course || 'geral'],
    queryFn: () => course
      ? filterCourseRecords(base44.entities.DailyChallenge, course, {}, '-date', 2000)
      : base44.entities.DailyChallenge.list('-date', 5000),
  });
  const ids = dailyChallenges.map((item) => item.id);
  const { data: challengeResponses = [], isLoading: loadingResponses, error: responsesError } = useQuery({
    queryKey: ['ranking-challenge-responses', course || 'geral', course ? ids : null],
    queryFn: () => course
      ? filterByParentIds(base44.entities.DailyChallengeResponse, 'challenge_id', ids, {}, '-date', 3000)
      : base44.entities.DailyChallengeResponse.list('-date', 3000),
    enabled: !course || ids.length > 0,
  });
  return { dailyChallenges, challengeResponses, isLoading: loadingChallenges || loadingResponses, error: challengesError || responsesError };
}
