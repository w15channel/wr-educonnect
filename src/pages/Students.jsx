import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { generateCode } from '@/lib/customAuth';
import { deleteAccessCodePreservingHistory } from '@/lib/accessCodeActions';
import { buildEnrollmentActivityStats, enrollmentStatsKey } from '@/lib/studentManagementStats';
import { fetchAllEntityRecords } from '../../base44/shared/scoreCache.js';
import { Users, Search, Eye, CheckCircle, XCircle, RefreshCw, SlidersHorizontal, Trash2, Pencil } from 'lucide-react';
import StudentQuickEdit from '@/components/admin/StudentQuickEdit';
import { functionLabel } from '@/lib/profileRoles';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const COURSE_NAMES = {
  tcc: 'Terapia TC', psicanalise: 'Psicanálise', sexologia: 'Sexologia', 'aconselhamento-familiar': 'Aconselhamento Familiar',
};

function FunctionBadge({ code }) {
  return (
    <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
      {functionLabel(code.profile_category, 'student')}
    </span>
  );
}

export default function Students() {
  const navigate = useNavigate();
  const location = useLocation();

  // Build base prefix: /adm or /student (no slug — routes are now flat)
  const scopedPrefix = (() => {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts[0] === 'student' || parts[0] === 'adm') return `/${parts[0]}`;
    return '';
  })();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');
  const [enrollingCode, setEnrollingCode] = useState(null);
  const [enrollNewCourse, setEnrollNewCourse] = useState('');
  const [editingCodeId, setEditingCodeId] = useState(null);
  const queryClient = useQueryClient();

  const { data: codes = [], isLoading: codesLoading, error: codesError } = useQuery({
    queryKey: ['access-codes', 'student-management'],
    queryFn: () => fetchAllEntityRecords(base44.entities.AccessCode),
  });

  const { data: activitySources, isLoading: activitiesLoading, error: activitiesError } = useQuery({
    queryKey: ['student-management-activity-sources'],
    queryFn: async () => {
      const [lessons, podcasts, tasks, lessonProgresses, taskSubmissions] = await Promise.all([
        fetchAllEntityRecords(base44.entities.RecordedLesson), fetchAllEntityRecords(base44.entities.Podcast),
        fetchAllEntityRecords(base44.entities.Task), fetchAllEntityRecords(base44.entities.LessonProgress),
        fetchAllEntityRecords(base44.entities.TaskSubmission),
      ]);
      return { lessons, podcasts, tasks, lessonProgresses, taskSubmissions };
    },
  });

  const { data: tuitions = [] } = useQuery({
    queryKey: ['tuitions'],
    queryFn: () => base44.entities.Tuition.list('-month_ref', 500),
  });

  const updateCodeMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AccessCode.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['access-codes'] }),
  });

  const deleteCodeMutation = useMutation({
    mutationFn: (code) => deleteAccessCodePreservingHistory(base44.entities.AccessCode, code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['access-codes'] });
      toast.success('Código da matrícula removido. O histórico e as demais matrículas foram preservados.');
    },
    onError: (error) => toast.error(`Erro ao remover código: ${error.message}`),
  });

  const enrollmentStats = React.useMemo(() => buildEnrollmentActivityStats(codes, activitySources), [codes, activitySources]);
  const getStudentStats = (code) => {
    const stats = enrollmentStats.get(enrollmentStatsKey(code.student_email, code.course)) || { submissions: 0, total: 0 };
    const ready = !activitiesLoading && !activitiesError && Boolean(activitySources) && Boolean(String(code.student_email || '').trim());
    return {
      moduleScore: stats.total,
      moduleScoreDisplay: ready ? `${stats.total} ativ.` : '—',
      submissions: ready ? stats.submissions : '—',
      submissionsValue: stats.submissions,
    };
  };

  const getStudentTuitionStatus = (code) => {
    const studentTuitions = tuitions.filter(t => t.student_email === code.student_email);
    if (studentTuitions.length === 0) return null;
    if (studentTuitions.some(t => t.status === 'overdue')) return 'overdue';
    if (studentTuitions.some(t => t.status === 'pending')) return 'pending';
    return 'paid';
  };

  const enrollMutation = useMutation({
    mutationFn: async ({ sourceCode, targetCourse }) => {
      const newCode = generateCode(targetCourse);
      const newAccessCode = await base44.entities.AccessCode.create({
        code: newCode,
        student_name: sourceCode.student_name,
        student_email: sourceCode.student_email,
        profile_name: sourceCode.profile_name,
        profile_bio: sourceCode.profile_bio,
        profile_avatar_color: sourceCode.profile_avatar_color,
        profile_avatar_emoji: sourceCode.profile_avatar_emoji,
        profile_photo_url: sourceCode.profile_photo_url,
        course: targetCourse,
        is_active: true,
      });
      return newAccessCode;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['access-codes'] });
      setEnrollingCode(null);
      setEnrollNewCourse('');
      toast.success('Aluno matriculado em novo curso!');
    },
  });

  const filtered = codes
    .filter(c =>
      !search ||
      (c.student_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.student_email || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.profile_name || '').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'alpha') return (a.profile_name || a.student_name || '').localeCompare(b.profile_name || b.student_name || '');
      if (sortBy === 'alpha_desc') return (b.profile_name || b.student_name || '').localeCompare(a.profile_name || a.student_name || '');
      if (sortBy === 'date_asc') return new Date(a.created_date) - new Date(b.created_date);
      if (sortBy === 'status_active') return (b.is_active ? 1 : 0) - (a.is_active ? 1 : 0);
      if (sortBy === 'tuition_overdue') {
        const ta = getStudentTuitionStatus(a) || '';
        const tb = getStudentTuitionStatus(b) || '';
        const order = { overdue: 0, pending: 1, paid: 2, '': 3 };
        return (order[ta] ?? 3) - (order[tb] ?? 3);
      }
      if (sortBy === 'submissions_desc') return getStudentStats(b).submissionsValue - getStudentStats(a).submissionsValue;
      if (sortBy === 'submissions_asc') return getStudentStats(a).submissionsValue - getStudentStats(b).submissionsValue;
      if (sortBy === 'avg_desc') {
        return getStudentStats(b).moduleScore - getStudentStats(a).moduleScore;
      }
      if (sortBy === 'avg_asc') {
        return getStudentStats(a).moduleScore - getStudentStats(b).moduleScore;
      }
      // date_desc default
      return new Date(b.created_date) - new Date(a.created_date);
    });

  const tuitionConfig = {
    paid: { label: 'Em dia', class: 'text-green-700 bg-green-100 border-green-200', icon: CheckCircle },
    pending: { label: 'Pendente', class: 'text-yellow-700 bg-yellow-100 border-yellow-200', icon: CheckCircle },
    overdue: { label: 'Inadimplente', class: 'text-red-700 bg-red-100 border-red-200', icon: XCircle },
  };

  return (
    <div className="app-page max-w-[1100px] mx-auto animate-fade-in-up">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-foreground">Gestão de Alunos</h2>
          <p className="text-muted-foreground text-sm mt-0.5">Gerencie alunos e códigos de acesso de todos os cursos</p>
        </div>
      </div>

      {/* Dialog para matricular em outro curso */}
      <Dialog open={!!enrollingCode} onOpenChange={() => { setEnrollingCode(null); setEnrollNewCourse(''); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Matricular em Outro Curso</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Aluno: <strong>{enrollingCode?.student_name || enrollingCode?.profile_name}</strong></p>
            <p className="text-sm">Selecione o novo curso:</p>
            <select
              value={enrollNewCourse}
              onChange={e => setEnrollNewCourse(e.target.value)}
              className="w-full h-10 rounded-xl border border-border bg-background text-foreground text-sm px-3"
            >
              <option value="">Escolher curso...</option>
              <option value="tcc" disabled={enrollingCode?.course === 'tcc'}>Terapia TC</option>
              <option value="psicanalise" disabled={enrollingCode?.course === 'psicanalise'}>Psicanalista Freudiano</option>
              <option value="sexologia" disabled={enrollingCode?.course === 'sexologia'}>Sexólogo(a)</option>
              <option value="aconselhamento-familiar" disabled={enrollingCode?.course === 'aconselhamento-familiar'}>Aconselhamento Familiar</option>
            </select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEnrollingCode(null); setEnrollNewCourse(''); }}>Cancelar</Button>
            <Button
              onClick={() => enrollMutation.mutate({ sourceCode: enrollingCode, targetCourse: enrollNewCourse })}
              disabled={!enrollNewCourse || enrollMutation.isPending}
            >
              {enrollMutation.isPending ? 'Matriculando...' : 'Matricular'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <>
          <div className="mb-4 grid grid-cols-1 md:flex md:flex-wrap items-stretch md:items-center gap-2.5 md:gap-3">
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Buscar aluno..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <SlidersHorizontal size={14} className="text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-10 text-xs w-full sm:w-56">
                  <SelectValue placeholder="Ordenar por..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date_desc">Mais recentes primeiro</SelectItem>
                  <SelectItem value="date_asc">Mais antigos primeiro</SelectItem>
                  <SelectItem value="alpha">A-Z (nome)</SelectItem>
                  <SelectItem value="alpha_desc">Z-A (nome)</SelectItem>
                  <SelectItem value="status_active">Ativos primeiro</SelectItem>
                  <SelectItem value="tuition_overdue">Inadimplentes primeiro</SelectItem>
                  <SelectItem value="submissions_desc">Mais entregas primeiro</SelectItem>
                  <SelectItem value="submissions_asc">Menos entregas primeiro</SelectItem>
                  <SelectItem value="avg_desc">Mais participações primeiro</SelectItem>
                  <SelectItem value="avg_asc">Menos participações primeiro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 h-10 text-xs w-full sm:w-auto"
              onClick={() => queryClient.invalidateQueries()}
            >
              <RefreshCw size={13} /> Atualizar Dados
            </Button>
          </div>

          {activitiesLoading && <p role="status" className="mb-3 text-xs text-muted-foreground">Carregando atividades por matrícula...</p>}
          {activitiesError && <p role="alert" className="mb-3 text-xs text-destructive">Não foi possível carregar as atividades por curso. Atualize os dados para tentar novamente.</p>}
          {codesError ? (
            <p role="alert" className="py-8 text-sm text-destructive">Não foi possível carregar as matrículas. Atualize os dados para tentar novamente.</p>
          ) : codesLoading ? (
            <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-muted rounded-2xl animate-pulse" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Users size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-lg font-semibold">Nenhum aluno encontrado</p>
              <p className="text-sm mt-1">Gere códigos na página "Códigos de Acesso"</p>
            </div>
          ) : (
            <>
              {/* Mobile card list */}
              <div className="flex flex-col gap-2 lg:hidden">
                {filtered.map(code => {
                  const stats = getStudentStats(code);
                  const displayName = code.profile_name || code.student_name || 'Sem nome';
                  const tStatus = getStudentTuitionStatus(code);
                  const tCfg = tStatus ? tuitionConfig[tStatus] : null;
                  return (
                    <div key={code.id} className="bg-card rounded-2xl border border-border p-3.5 flex flex-col gap-3">
                      {editingCodeId === code.id ? (
                        <StudentQuickEdit code={code} onDone={() => setEditingCodeId(null)} />
                      ) : (
                      <>
                      <div className="flex items-center gap-3">
                      {code.profile_photo_url ? (
                        <img src={code.profile_photo_url} alt={displayName} className="w-10 h-10 rounded-full object-cover shrink-0 border border-border" />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0"
                          style={{ backgroundColor: code.profile_avatar_color || '#5b5ef4' }}
                        >
                          {displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-foreground truncate">{displayName}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{code.student_email || 'Sem e-mail cadastrado'}</p>
                        <p className="text-[11px] text-muted-foreground">Turma: {COURSE_NAMES[code.course || 'tcc'] || code.course}</p>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5">
                          <code className="text-[10px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">{code.code}</code>
                          {tCfg && (
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tCfg.class}`}>{tCfg.label}</span>
                          )}
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${code.is_active ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>
                            {code.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                      </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-xl border border-border px-2.5 py-2 bg-secondary/30">
                          <p className="text-muted-foreground">Entregas</p>
                          <p className="font-semibold text-foreground">{stats.submissions}</p>
                        </div>
                        <div className="rounded-xl border border-border px-2.5 py-2 bg-secondary/30">
                          <p className="text-muted-foreground truncate">Participações</p>
                          <p className="font-semibold text-foreground">{stats.moduleScoreDisplay}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-2">
                          <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Função</p>
                          <FunctionBadge code={code} />
                        </div>
                        <button onClick={() => setEditingCodeId(code.id)} className="h-10 px-3 text-foreground border border-border hover:bg-secondary rounded-xl transition-colors text-xs font-semibold flex items-center justify-center gap-1.5" title="Editar dados">
                          <Pencil size={15} /> Editar
                        </button>
                        <button onClick={() => navigate(`${scopedPrefix}/students/${code.id}`)} className="h-10 px-3 text-primary border border-border hover:bg-primary/10 rounded-xl transition-colors text-xs font-semibold flex items-center justify-center gap-1.5">
                           <Eye size={15} /> Detalhes
                         </button>
                      </div>

                      <div className="w-full">
                         <button onClick={() => { if (confirm('Remover apenas o código desta matrícula? As demais matrículas, pontuações, entregas e certificados serão preservados.')) deleteCodeMutation.mutate(code); }} disabled={deleteCodeMutation.isPending} className="w-full h-10 px-3 text-red-500 border border-red-200 hover:bg-red-100 rounded-xl transition-colors text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50" title="Remover código da matrícula">
                           <Trash2 size={15} /> Remover
                         </button>
                      </div>
                      </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Desktop table */}
              <div className="hidden lg:block bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-secondary/50 border-b border-border text-xs text-muted-foreground font-bold uppercase tracking-wider">
                        <th className="p-4">Aluno</th>
                        <th className="p-4">Código</th>
                        <th className="p-4">Entregas</th>
                        <th className="p-4">Participações</th>
                        <th className="p-4">Mensalidade</th>
                        <th className="p-4">Função</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(code => {
                        const stats = getStudentStats(code);
                        const displayName = code.profile_name || code.student_name || 'Sem nome';
                        const tStatus = getStudentTuitionStatus(code);
                        const tCfg = tStatus ? tuitionConfig[tStatus] : null;
                        if (editingCodeId === code.id) {
                          return (
                            <tr key={code.id} className="border-b border-border bg-secondary/10">
                              <td className="p-4" colSpan={8}>
                                <StudentQuickEdit code={code} onDone={() => setEditingCodeId(null)} />
                              </td>
                            </tr>
                          );
                        }
                        return (
                          <tr key={code.id} className="border-b border-border hover:bg-secondary/20 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                {code.profile_photo_url ? (
                                <img src={code.profile_photo_url} alt={displayName} className="w-9 h-9 rounded-full object-cover shrink-0 border border-border" />
                              ) : (
                                <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0" style={{ backgroundColor: code.profile_avatar_color || '#5b5ef4' }}>
                                  {displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                              )}
                                <div>
                                  <p className="font-semibold text-foreground text-sm">{displayName}</p>
                                  <p className="text-xs text-muted-foreground">{code.student_email || '—'}</p>
                                  <p className="text-xs text-muted-foreground">Turma: {COURSE_NAMES[code.course || 'tcc'] || code.course}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <code className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded-lg">{code.code}</code>
                            </td>
                            <td className="p-4 font-semibold text-foreground text-sm">{stats.submissions}</td>
                            <td className="p-4 font-bold text-foreground">{stats.moduleScoreDisplay}</td>
                            <td className="p-4">
                              {tCfg ? (
                                <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border font-semibold ${tCfg.class}`}>
                                  <tCfg.icon size={11} /> {tCfg.label}
                                </span>
                              ) : <span className="text-xs text-muted-foreground">—</span>}
                            </td>
                            <td className="p-4 min-w-36">
                              <FunctionBadge code={code} />
                            </td>
                            <td className="p-4">
                              <Select
                                value={code.is_active ? 'active' : 'inactive'}
                                onValueChange={(v) => updateCodeMutation.mutate({ id: code.id, data: { is_active: v === 'active' } })}
                              >
                                <SelectTrigger className="w-28 h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">Ativo</SelectItem>
                                  <SelectItem value="inactive">Inativo</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <button onClick={() => setEditingCodeId(code.id)} className="flex items-center gap-1 text-xs text-foreground hover:underline font-semibold" title="Editar dados">
                                  <Pencil size={13} /> Editar
                                </button>
                                <button onClick={() => navigate(`${scopedPrefix}/students/${code.id}`)} className="flex items-center gap-1 text-xs text-primary hover:underline font-semibold">
                                  <Eye size={13} /> Detalhes
                                </button>
                                <button onClick={() => { if (confirm('Remover apenas o código desta matrícula? As demais matrículas, pontuações, entregas e certificados serão preservados.')) deleteCodeMutation.mutate(code); }} disabled={deleteCodeMutation.isPending} className="flex items-center gap-1 text-xs text-red-500 hover:underline font-semibold disabled:opacity-50">
                                  <Trash2 size={13} /> Remover
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
      </>

    </div>
  );
}