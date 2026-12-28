import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3 } from 'lucide-react';

// Uma voz por vez: o card em foco assume o áudio; os demais ficam mudos.
let audioOwner = null;

function stopOwner() {
  if (!audioOwner) return;
  audioOwner.pause();
  if (audioOwner.tagName === 'AUDIO') audioOwner.currentTime = 0;
  else audioOwner.muted = true;
  audioOwner = null;
}

function claimAudio(video, narration) {
  const owner = narration || video;
  if (!owner) return;
  if (audioOwner && audioOwner !== owner) stopOwner();
  audioOwner = owner;
  if (narration) {
    if (video) {
      video.muted = true;
      video.play().catch(() => {});
    }
    narration.currentTime = 0;
    narration.play().catch(() => {});
    return;
  }
  video.muted = false;
  const attempt = video.play();
  if (attempt && attempt.catch) {
    attempt.catch(() => { video.muted = true; video.play().catch(() => {}); });
  }
}

export default function PortalCourseCard({ course, isAdmin, staffAccess = false, onEnter }) {
  const Icon = course.icon;
  const videoRef = useRef(null);
  const narrationRef = useRef(null);
  const actionClass = 'inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border border-course/40 bg-course/10 px-4 py-3 text-sm font-semibold text-course hover:bg-course/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-course';

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Com narração, o vídeo fica mudo e só a voz do card toca, a partir de um gesto.
    if (course.introAudio) {
      video.muted = true;
      video.play().catch(() => {});
      return;
    }
    if (!audioOwner) {
      // O primeiro card assume o áudio automaticamente; os demais entram mudos.
      claimAudio(video);
    } else {
      video.muted = true;
      video.play().catch(() => {});
    }
  }, [course.introAudio]);

  const startAudio = () => claimAudio(videoRef.current, narrationRef.current);

  return <article className={`${course.theme} flex h-full flex-col overflow-hidden rounded-2xl border border-course/30 bg-portal-surface`}>
    <div className="relative overflow-hidden bg-course/10" onClick={course.introAudio ? startAudio : undefined}>
      {course.video
        ? <video ref={videoRef} src={course.video} loop playsInline autoPlay controls preload="auto" onMouseEnter={startAudio} aria-label={`Vídeo de apresentação: ${course.title}`} className="aspect-video w-full object-cover" />
        : <div className="flex h-36 items-center justify-center"><Icon size={52} strokeWidth={1.2} className="text-course" aria-hidden="true" /></div>}
      {course.introAudio && <audio ref={narrationRef} src={course.introAudio} preload="auto" aria-label={`Narração de apresentação: ${course.title}`} />}
      <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-course/30 bg-portal-background px-3 py-1.5 text-xs font-medium text-course">{!course.available && <Clock3 size={13} />}{course.available ? 'Disponível' : staffAccess ? 'Em preparação · acesso interno' : 'Em breve'}</span>
    </div>
    <div className="flex flex-1 flex-col p-6">
      <p className="text-xs text-course">{course.qualification}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-portal-text">{course.title}</h2>
      <p className="mb-6 mt-3 flex-1 text-sm leading-relaxed text-portal-muted">{course.description}</p>
      {course.available || staffAccess ? <button onClick={() => onEnter(course.id)} className={actionClass} title={isAdmin ? 'Entrar no curso para editar os conteúdos' : 'Entrar no curso'}>Entrar no curso<ArrowUpRight size={18} /></button> : <Link to={`/courses/${course.id}`} className={actionClass}>Conhecer a formação<ArrowUpRight size={18} /></Link>}
    </div>
  </article>;
}