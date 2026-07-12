import { useState, type ReactNode } from 'react';
import type { Exercise, ExerciseAnswer, ExerciseResult, ExerciseStatus } from './model';
import { gradeExercise } from './grading';
import { useQuizSession } from '../quiz-session/QuizSession';
const labels: Record<Exercise['kind'], string> = {
  'multiple-choice': 'Выбор ответа',
  'true-false': 'Проверка факта',
  'fill-blank': 'Заполните пропуск',
  'order-steps': 'Порядок шагов',
  'match-pairs': 'Сопоставление',
  'spot-hallucination': 'Найдите галлюцинацию',
  'prompt-builder': 'Соберите промпт',
  'case-study': 'Разбор кейса',
  'constraint-conflict': 'Лаборатория конфликтов',
};
export function ExerciseShell({
  exercise,
  answer,
  complete,
  onReset,
  children,
}: {
  exercise: Exercise;
  answer: ExerciseAnswer;
  complete: boolean;
  onReset: () => void;
  children: ReactNode;
}) {
  const [result, setResult] = useState<ExerciseResult>();
  const [status, setStatus] = useState<ExerciseStatus>('idle');
  const session = useQuizSession();
  const submit = () => {
    const next = gradeExercise(exercise, answer);
    setResult(next);
    setStatus(next.status);
    session?.recordResult(next);
  };
  const retry = () => {
    setResult(undefined);
    setStatus('idle');
    onReset();
    session?.removeResult(exercise.id);
  };
  return (
    <section
      className={`exercise exercise--${exercise.kind} exercise--${status}`}
      aria-labelledby={`${exercise.id}-title`}
    >
      <div className="exercise__header">
        <span className="exercise__type">{labels[exercise.kind]}</span>
        {exercise.title && <h3 id={`${exercise.id}-title`}>{exercise.title}</h3>}
      </div>
      <p className="exercise__prompt">{exercise.prompt}</p>
      {children}
      <div className="exercise__actions">
        {!result ? (
          <button disabled={!complete} onClick={submit}>
            Проверить
          </button>
        ) : (
          <>
            <button disabled={exercise.retryable === false} onClick={retry}>
              Попробовать ещё раз
            </button>
            <span>
              {result.score} / {result.maxPoints} балла
            </span>
          </>
        )}
      </div>
      {result && (
        <div
          className={`exercise__feedback exercise__feedback--${status}`}
          role="status"
          aria-live="polite"
        >
          <strong>
            {status === 'correct'
              ? 'Верно.'
              : result.score > 0
                ? 'Частично верно.'
                : 'Пока неверно.'}
          </strong>
          {result.feedback.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      )}
    </section>
  );
}
