import { describe, expect, it } from 'vitest';
import { gradeExercise } from './grading';
import type { MatchPairsExercise, MultipleChoiceExercise } from './model';
describe('gradeExercise', () => {
  it('начисляет 3 из 4 баллов за частично верное сопоставление', () => {
    const e: MatchPairsExercise = {
      id: 'pairs',
      kind: 'match-pairs',
      prompt: '',
      explanation: '',
      maxPoints: 4,
      left: [],
      right: [],
      correctPairs: { a: '1', b: '2', c: '3', d: '4' },
    };
    const result = gradeExercise(e, {
      kind: 'match-pairs',
      pairs: { a: '1', b: '2', c: 'x', d: '4' },
    });
    expect(result.ratio).toBe(0.75);
    expect(result.score).toBe(3);
    expect(result.status).toBe('incorrect');
  });
  it('штрафует за лишний вариант в multiple choice', () => {
    const e: MultipleChoiceExercise = {
      id: 'mc',
      kind: 'multiple-choice',
      prompt: '',
      explanation: '',
      maxPoints: 1,
      options: [],
      correctOptionIds: ['a'],
    };
    const result = gradeExercise(e, { kind: 'multiple-choice', selectedIds: ['a', 'b'] });
    expect(result.ratio).toBeLessThan(1);
  });
});
