import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { defaultWorkbookChapters, loadWorkbookRecords, mergeWorkbookChapters, workbookBookId } from '@/lib/courseWorkbook';

/** A mesma apostila alimenta a leitura e os geradores de avaliações. */
export default function useCourseWorkbook(course) {
  const query = useQuery({
    queryKey: ['apostila-lessons', workbookBookId(course)],
    queryFn: () => loadWorkbookRecords(course),
    placeholderData: undefined,
  });
  const chapters = useMemo(
    () => mergeWorkbookChapters(defaultWorkbookChapters(course), query.data || []),
    [course, query.data],
  );
  return { ...query, chapters };
}
