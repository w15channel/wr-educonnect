// Conclusões são ligadas ao curso pelo ID da aula da apostila ou da tarefa,
// não apenas pelo e-mail compartilhado entre matrículas diferentes.
export function countCertificationProgress(chapters, lessonProgresses, tasks, taskSubmissions) {
  const lessonIds = new Set((chapters || []).flatMap((chapter) => (chapter.lessons || [])
    .map((lesson) => `apostila:${chapter.id}:${lesson.id}`)));
  const taskIds = new Set((tasks || []).map((task) => task.id).filter(Boolean));
  return {
    lessonsWatched: new Set((lessonProgresses || [])
      .filter((progress) => progress.watched && lessonIds.has(progress.lesson_id))
      .map((progress) => progress.lesson_id)).size,
    tasksSubmitted: new Set((taskSubmissions || [])
      .map((submission) => submission.task_id).filter((id) => taskIds.has(id))).size,
  };
}
