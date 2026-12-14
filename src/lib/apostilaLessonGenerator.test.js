import { beforeEach, describe, expect, it, vi } from 'vitest';
import { generateApostilaLesson } from '@/lib/apostilaLessonGenerator';

const mocks = vi.hoisted(() => ({ invokeLunaAI: vi.fn() }));
vi.mock('@/lib/pollinationsAI', () => ({ invokeLunaAI: mocks.invokeLunaAI }));

const validParagraph = Array.from({ length: 62 }, (_, index) => `palavra${index + 1}`).join(' ');

beforeEach(() => {
  mocks.invokeLunaAI.mockReset();
  mocks.invokeLunaAI.mockImplementation(async ({ response_json_schema }) => {
    const topicProperties = response_json_schema.properties.topics.items.properties;
    if (topicProperties.focus) {
      return {
        topics: Array.from({ length: 6 }, (_, index) => ({
          title: `Tema ${index + 1}`,
          focus: `Foco específico do tema ${index + 1}`,
        })),
      };
    }
    return { paragraphs: Array.from({ length: 6 }, () => validParagraph) };
  });
});

describe('geração de aula da apostila', () => {
  it('aplica a mesma sequência de planejamento e escrita por tópico para cada aula', async () => {
    const stages = [];
    const result = await generateApostilaLesson({
      lesson: { title: 'Aula 3 — Tema específico', content: '<p>Texto-base próprio desta aula.</p>' },
      courseTitle: 'Terapia Comportamental',
      onStage: (stage) => stages.push(stage),
    });

    expect(mocks.invokeLunaAI).toHaveBeenCalledTimes(7);
    expect(result.validation.valid).toBe(true);
    expect(result.topics).toHaveLength(6);
    expect(result.topics.every((topic) => topic.paragraphs.length === 6)).toBe(true);
    expect(result.content).toContain('AULA 3 — TEMA ESPECÍFICO');
    expect(stages[0]).toContain('Planejando os seis tópicos');
    expect(stages.some((stage) => stage.includes('Escrevendo tópico 6/6'))).toBe(true);
    expect(mocks.invokeLunaAI.mock.calls[0][0].prompt).toContain('Texto-base próprio desta aula.');
  });

  it('interrompe quando a aula selecionada não tem texto-base', async () => {
    await expect(generateApostilaLesson({ lesson: { title: 'Aula sem texto', content: '' } }))
      .rejects.toThrow('ainda não possui conteúdo');
    expect(mocks.invokeLunaAI).not.toHaveBeenCalled();
  });
});