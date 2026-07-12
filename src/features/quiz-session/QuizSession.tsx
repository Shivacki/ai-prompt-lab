import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import type { Exercise, ExerciseResult } from '../exercises/model';
import { ExerciseRenderer } from '../exercises/ExerciseRenderer';
type State = { results: Record<string, ExerciseResult>; finished: boolean };
type Action =
  | { type: 'record'; result: ExerciseResult }
  | { type: 'remove'; id: string }
  | { type: 'finish' }
  | { type: 'restart' };
const Context = createContext<{
  recordResult: (r: ExerciseResult) => void;
  removeResult: (id: string) => void;
} | null>(null);
function reducer(s: State, a: Action): State {
  if (a.type === 'record')
    return { ...s, results: { ...s.results, [a.result.exerciseId]: a.result } };
  if (a.type === 'remove') {
    const { [a.id]: _, ...results } = s.results;
    return { ...s, results };
  }
  if (a.type === 'finish') return { ...s, finished: true };
  return { results: {}, finished: false };
}
export const useQuizSession = () => useContext(Context);
export function QuizSession({ title, exercises }: { title: string; exercises: Exercise[] }) {
  const [state, dispatch] = useReducer(reducer, { results: {}, finished: false });
  const answered = Object.keys(state.results).length;
  const earned = Object.values(state.results).reduce((s, r) => s + r.score, 0);
  const maximum = exercises.reduce((s, e) => s + e.maxPoints, 0);
  const percent = maximum ? Math.round((earned / maximum) * 100) : 0;
  const value = useMemo(
    () => ({
      recordResult: (result: ExerciseResult) => dispatch({ type: 'record', result }),
      removeResult: (id: string) => dispatch({ type: 'remove', id }),
    }),
    [],
  );
  return (
    <Context.Provider value={value}>
      <main className="quiz-page">
        <header className="quiz-header">
          <p className="eyebrow">Итоговый тест</p>
          <h1>{title}</h1>
          <progress value={answered} max={exercises.length}>
            {answered}/{exercises.length}
          </progress>
          <p>
            Выполнено: {answered} из {exercises.length}. Баллы: {earned} из {maximum}.
          </p>
        </header>
        {exercises.map((exercise) => (
          <ExerciseRenderer key={exercise.id} exercise={exercise} />
        ))}
        <button
          disabled={answered !== exercises.length}
          onClick={() => dispatch({ type: 'finish' })}
        >
          Завершить тест
        </button>
        {state.finished && (
          <section className="quiz-summary" aria-live="polite">
            <h2>Результат: {percent}%</h2>
            <p>
              {percent >= 85
                ? 'Отлично: переходите к сложным кейсам.'
                : percent >= 60
                  ? 'База есть: повторите темы с частичными баллами.'
                  : 'Повторите статьи о структуре промпта и галлюцинациях.'}
            </p>
            <ul>
              {exercises.map((e) => (
                <li key={e.id}>
                  {e.title ?? e.prompt}: {state.results[e.id].score}/{state.results[e.id].maxPoints}
                </li>
              ))}
            </ul>
            <button onClick={() => dispatch({ type: 'restart' })}>Пройти заново</button>
          </section>
        )}
      </main>
    </Context.Provider>
  );
}
export function QuizProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
