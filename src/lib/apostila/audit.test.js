import { describe, it } from 'vitest';
import { PROFESSOR_LINE, analyzeLesson, parseLesson, countWords } from '@/lib/apostilaStructure';

const moduleFiles = Object.entries(
  import.meta.glob('./**/mod*.js', { eager: true }),
).filter(([path]) => /\/mod\d+\.js$/.test(path));

describe('auditoria das apostilas', () => {
  it('lista as aulas fora do contrato do gerador', () => {
    const report = [];
    for (const [path, mod] of moduleFiles) {
      const course = path.split('/').slice(1, -1).join('/') || 'tcc';
      const entries = Object.entries(mod).filter(([key]) => /^MOD\d+$/.test(key));
      for (const [, value] of entries) {
        for (const lesson of value?.lessons || []) {
          const content = String(lesson.content || '');
          const problems = [];
          if (!content.trim()) problems.push('sem conteúdo');
          else {
            if (!content.includes(PROFESSOR_LINE)) problems.push('sem cabeçalho institucional');
            const topics = parseLesson(content);
            const analysis = analyzeLesson(topics);
            if (!analysis.valid) problems.push(...analysis.issues.slice(0, 3));
            if (countWords(content) < 1700) problems.push(`${countWords(content)} palavras`);
          }
          if (problems.length) {
            report.push({ course, file: path, id: lesson.id, title: String(lesson.title || '').slice(0, 60), problems });
          }
        }
      }
    }
    const byCourse = report.reduce((acc, item) => {
      acc[item.course] = (acc[item.course] || 0) + 1;
      return acc;
    }, {});
    const structural = report.filter((item) =>
      item.problems.some((p) => /0 tópicos|sem conteúdo|tópicos \(devem ser 6\)|parágrafos \(devem ser 6\)|sem cabeçalho/.test(p)));
    console.log('ARQUIVOS:', moduleFiles.length);
    console.log('AULAS FORA DO CONTRATO:', report.length);
    console.log('ESTRUTURAIS:', structural.length);
    console.log('POR CURSO:', JSON.stringify(byCourse));
    report.forEach((item) => {
      console.log(`${item.id} | ${item.title} | ${item.problems[0]}`);
    });
  });
});