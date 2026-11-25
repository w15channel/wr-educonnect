import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterCourseRecords } from '@/lib/courseScope';

// Permite associar uma participação de podcast ao curso do episódio original.
export default function useRankingPodcasts(course) {
  return useQuery({
    queryKey: ['ranking-podcasts', course || 'geral'],
    queryFn: () => course
      ? filterCourseRecords(base44.entities.Podcast, course, {}, 'order', 500)
      : base44.entities.Podcast.list('order', 2000),
  });
}
