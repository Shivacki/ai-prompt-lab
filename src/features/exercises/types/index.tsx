import { useState } from 'react';
import type {
  CaseStudyExercise,
  FillBlankExercise,
  MatchPairsExercise,
  MultipleChoiceExercise,
  OrderStepsExercise,
  PromptBuilderExercise,
  SpotHallucinationExercise,
  TrueFalseExercise,
} from '../model';
import { ExerciseShell } from '../ExerciseShell';
const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);
export function MultipleChoice({ exercise }: { exercise: MultipleChoiceExercise }) {
  const [selected, setSelected] = useState<string[]>([]);
  const multi = (exercise.maxSelections ?? 1) > 1;
  const toggle = (id: string) =>
    setSelected((cur) =>
      multi ? (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]) : [id],
    );
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'multiple-choice', selectedIds: selected }}
      complete={
        selected.length >= (exercise.minSelections ?? 1) &&
        selected.length <= (exercise.maxSelections ?? 1)
      }
      onReset={() => setSelected([])}
    >
      <fieldset className="choice-list">
        <legend className="sr-only">{exercise.prompt}</legend>
        {exercise.options.map((o) => (
          <label className="choice-item" key={o.id}>
            <input
              type={multi ? 'checkbox' : 'radio'}
              name={exercise.id}
              checked={selected.includes(o.id)}
              onChange={() => toggle(o.id)}
            />
            {o.label}
          </label>
        ))}
      </fieldset>
    </ExerciseShell>
  );
}
export function TrueFalse({ exercise }: { exercise: TrueFalseExercise }) {
  const [value, setValue] = useState<boolean | null>(null);
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'true-false', value }}
      complete={value !== null}
      onReset={() => setValue(null)}
    >
      <p className="statement">{exercise.statement}</p>
      <div className="button-group">
        <button className={value === true ? 'selected' : ''} onClick={() => setValue(true)}>
          Верно
        </button>
        <button className={value === false ? 'selected' : ''} onClick={() => setValue(false)}>
          Неверно
        </button>
      </div>
    </ExerciseShell>
  );
}
export function FillBlank({ exercise }: { exercise: FillBlankExercise }) {
  const [value, setValue] = useState('');
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'fill-blank', value }}
      complete={Boolean(value.trim())}
      onReset={() => setValue('')}
    >
      <label className="fill-blank">
        {exercise.textBefore}
        <input aria-label="Ответ" value={value} onChange={(e) => setValue(e.target.value)} />
        {exercise.textAfter}
      </label>
    </ExerciseShell>
  );
}
export function OrderSteps({ exercise }: { exercise: OrderStepsExercise }) {
  const [order, setOrder] = useState(() => shuffle(exercise.items.map((x) => x.id)));
  const shift = (index: number, delta: number) =>
    setOrder((cur) => {
      const target = index + delta;
      if (target < 0 || target >= cur.length) return cur;
      const next = [...cur];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'order-steps', order }}
      complete
      onReset={() => setOrder(shuffle(exercise.items.map((x) => x.id)))}
    >
      <ol className="sortable-list">
        {order.map((id, index) => {
          const item = exercise.items.find((x) => x.id === id)!;
          return (
            <li className="sortable-item" key={id}>
              <span>{item.label}</span>
              <button
                aria-label={`Выше: ${item.label}`}
                onClick={() => shift(index, -1)}
                disabled={!index}
              >
                ↑
              </button>
              <button
                aria-label={`Ниже: ${item.label}`}
                onClick={() => shift(index, 1)}
                disabled={index === order.length - 1}
              >
                ↓
              </button>
            </li>
          );
        })}
      </ol>
      <p className="hint">
        Используйте кнопки вверх/вниз. Это доступная альтернатива drag-and-drop.
      </p>
    </ExerciseShell>
  );
}
export function MatchPairs({ exercise }: { exercise: MatchPairsExercise }) {
  const [pairs, setPairs] = useState<Record<string, string>>({});
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'match-pairs', pairs }}
      complete={Object.keys(pairs).length === exercise.left.length}
      onReset={() => setPairs({})}
    >
      <div className="pairs">
        {exercise.left.map((left) => (
          <label className="pair-row" key={left.id}>
            <span>{left.label}</span>
            <select
              value={pairs[left.id] ?? ''}
              onChange={(e) => setPairs((cur) => ({ ...cur, [left.id]: e.target.value }))}
            >
              <option value="">Выберите определение</option>
              {exercise.right.map((right) => (
                <option key={right.id} value={right.id}>
                  {right.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </ExerciseShell>
  );
}
export function SpotHallucination({ exercise }: { exercise: SpotHallucinationExercise }) {
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'spot-hallucination', selectedSegmentIds: selected }}
      complete={selected.length > 0}
      onReset={() => setSelected([])}
    >
      <p className="answer-text">
        {exercise.segments.map((s) => (
          <button
            key={s.id}
            className={`text-segment ${selected.includes(s.id) ? 'is-selected' : ''}`}
            aria-pressed={selected.includes(s.id)}
            onClick={() => toggle(s.id)}
          >
            {s.text}
          </button>
        ))}
      </p>
    </ExerciseShell>
  );
}
export function PromptBuilder({ exercise }: { exercise: PromptBuilderExercise }) {
  const [ids, setIds] = useState<string[]>([]);
  const toggle = (id: string) =>
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const move = (index: number, delta: number) =>
    setIds((cur) => {
      const to = index + delta;
      if (to < 0 || to >= cur.length) return cur;
      const n = [...cur];
      [n[index], n[to]] = [n[to], n[index]];
      return n;
    });
  const picked = ids.map((id) => exercise.blocks.find((b) => b.id === id)!);
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'prompt-builder', blockIds: ids }}
      complete={ids.length > 0}
      onReset={() => setIds([])}
    >
      <div className="builder">
        <div>
          <h4>Доступные блоки</h4>
          {exercise.blocks.map((block) => (
            <button
              key={block.id}
              className={ids.includes(block.id) ? 'block selected' : 'block'}
              onClick={() => toggle(block.id)}
            >
              {block.label}
            </button>
          ))}
        </div>
        <div>
          <h4>Структура промпта</h4>
          {picked.length === 0 && <p className="hint">Выберите блоки слева.</p>}
          {picked.map((block, index) => (
            <div className="built-block" key={block.id}>
              <strong>{block.label}</strong>
              <p>{block.text}</p>
              <button onClick={() => move(index, -1)} disabled={!index}>
                ↑
              </button>
              <button onClick={() => move(index, 1)} disabled={index === picked.length - 1}>
                ↓
              </button>
            </div>
          ))}
        </div>
      </div>
    </ExerciseShell>
  );
}
export function CaseStudy({ exercise }: { exercise: CaseStudyExercise }) {
  const [prompt, setPrompt] = useState('');
  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'case-study', prompt }}
      complete={Boolean(prompt.trim())}
      onReset={() => setPrompt('')}
    >
      <div className="case">
        <p>
          <strong>Плохой промпт:</strong> «{exercise.badPrompt}»
        </p>
        <label>
          Ваш улучшенный промпт
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={7}
            placeholder="Укажите роль, контекст, задачу, ограничения и формат..."
          />
        </label>
        <details>
          <summary>Показать эталон после своей попытки</summary>
          <pre>{exercise.referencePrompt}</pre>
        </details>
      </div>
    </ExerciseShell>
  );
}
