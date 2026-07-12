import type { CaseStudyExercise, Exercise, ExerciseAnswer, ExerciseResult } from './model';
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const make = (e: Exercise, ratio: number, feedback: string[]): ExerciseResult => {
  const r = clamp(ratio);
  return {
    exerciseId: e.id,
    kind: e.kind,
    maxPoints: e.maxPoints,
    score: Math.round(e.maxPoints * r * 100) / 100,
    ratio: r,
    status: r === 1 ? 'correct' : 'incorrect',
    feedback,
    answeredAt: new Date().toISOString(),
  };
};
const f1 = (actual: string[], expected: string[]) => {
  const a = new Set(actual);
  const e = new Set(expected);
  const tp = [...a].filter((x) => e.has(x)).length;
  if (!tp) return 0;
  const p = tp / a.size;
  const r = tp / e.size;
  return (2 * p * r) / (p + r);
};
const normal = (value: string, sensitive = false) => {
  const v = value.trim().replace(/\s+/g, ' ');
  return sensitive ? v : v.toLocaleLowerCase('ru-RU');
};
function gradeCase(e: CaseStudyExercise, prompt: string) {
  if (prompt.trim().split(/\s+/).filter(Boolean).length < (e.minWords ?? 8))
    return make(e, 0, [`Нужно не менее ${e.minWords ?? 8} слов для оценки структуры.`]);
  const text = prompt.toLocaleLowerCase('ru-RU');
  const total = e.criteria.reduce((s, x) => s + x.weight, 0);
  let earned = 0;
  const feedback = e.criteria.map((c) => {
    const pass = c.patterns.some((p) => new RegExp(p, 'i').test(text));
    if (pass) {
      earned += c.weight;
      return `✓ ${c.label}`;
    }
    return `△ ${c.label}: ${c.feedback}`;
  });
  return make(e, earned / total, feedback);
}
export function gradeExercise(e: Exercise, a: ExerciseAnswer): ExerciseResult {
  switch (e.kind) {
    case 'multiple-choice':
      return a.kind === e.kind
        ? make(e, f1(a.selectedIds, e.correctOptionIds), [e.explanation])
        : make(e, 0, ['Некорректный ответ']);
    case 'true-false':
      return a.kind === e.kind
        ? make(e, Number(a.value === e.correct), [
            a.value === e.correct ? e.explanation : (e.falseExplanation ?? e.explanation),
          ])
        : make(e, 0, ['Некорректный ответ']);
    case 'fill-blank':
      return a.kind === e.kind
        ? make(
            e,
            Number(
              e.acceptedAnswers
                .map((x) => normal(x, e.caseSensitive))
                .includes(normal(a.value, e.caseSensitive)),
            ),
            [e.explanation],
          )
        : make(e, 0, ['Некорректный ответ']);
    case 'order-steps':
      return a.kind === e.kind
        ? make(
            e,
            a.order.filter((id, i) => id === e.correctOrder[i]).length / e.correctOrder.length,
            [e.explanation],
          )
        : make(e, 0, ['Некорректный ответ']);
    case 'match-pairs': {
      if (a.kind !== e.kind) return make(e, 0, ['Некорректный ответ']);
      const entries = Object.entries(e.correctPairs);
      const count = entries.filter(([l, r]) => a.pairs[l] === r).length;
      return make(e, count / entries.length, [
        `Верно сопоставлено: ${count} из ${entries.length}.`,
        e.explanation,
      ]);
    }
    case 'spot-hallucination':
      return a.kind === e.kind
        ? make(e, f1(a.selectedSegmentIds, e.requiredSegmentIds), [e.explanation])
        : make(e, 0, ['Некорректный ответ']);
    case 'prompt-builder': {
      if (a.kind !== e.kind) return make(e, 0, ['Некорректный ответ']);
      const selected = a.blockIds.map((id) => e.blocks.find((b) => b.id === id)).filter(Boolean);
      const types = new Set(selected.map((b) => b!.type));
      const required =
        e.requiredBlockTypes.filter((t) => types.has(t)).length / e.requiredBlockTypes.length;
      const order = selected.map((b) => b!.type);
      const ordered =
        order.filter((t, i) => t === e.recommendedOrder[i]).length / e.recommendedOrder.length;
      return make(e, required * 0.8 + ordered * 0.2, [e.explanation]);
    }
    case 'case-study':
      return a.kind === e.kind ? gradeCase(e, a.prompt) : make(e, 0, ['Некорректный ответ']);
    case 'constraint-conflict': {
      if (a.kind !== e.kind) return make(e, 0, ['Некорректный ответ']);
      const segments = f1(a.selectedSegmentIds, e.conflictSegmentIds);
      const type = Number(a.conflictType === e.correctConflictType);
      const option = Number(e.options.find((o) => o.id === a.optionId)?.correct === true);
      return make(e, segments * 0.4 + type * 0.25 + option * 0.35, [e.explanation]);
    }
  }
}
