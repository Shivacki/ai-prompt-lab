import { useState } from 'react';
import type { ConstraintConflictExercise } from '../model';
import { ExerciseShell } from '../ExerciseShell';

export function ConstraintConflictLab({ exercise }: { exercise: ConstraintConflictExercise }) {
  const [selectedSegmentIds, setSelectedSegmentIds] = useState<string[]>([]);
  const [conflictType, setConflictType] = useState<'volume' | 'format' | 'priority' | null>(null);
  const [optionId, setOptionId] = useState<string | null>(null);

  const toggleSegment = (id: string) => {
    setSelectedSegmentIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  return (
    <ExerciseShell
      exercise={exercise}
      answer={{ kind: 'constraint-conflict', selectedSegmentIds, conflictType, optionId }}
      complete={selectedSegmentIds.length > 0 && conflictType !== null && optionId !== null}
      onReset={() => {
        setSelectedSegmentIds([]);
        setConflictType(null);
        setOptionId(null);
      }}
    >
      <div className="conflict-lab">
        <p className="hint">1. Выделите конфликтующие фрагменты промпта.</p>
        <p className="answer-text">
          {exercise.segments.map((segment) => (
            <button
              key={segment.id}
              type="button"
              className={`text-segment ${selectedSegmentIds.includes(segment.id) ? 'is-selected' : ''}`}
              aria-pressed={selectedSegmentIds.includes(segment.id)}
              onClick={() => toggleSegment(segment.id)}
            >
              {segment.text}
            </button>
          ))}
        </p>
        <fieldset className="choice-list">
          <legend>2. Какой это тип конфликта?</legend>
          {(
            [
              { id: 'volume', label: 'Объём ответа' },
              { id: 'format', label: 'Формат ответа' },
              { id: 'priority', label: 'Приоритет инструкций' },
            ] as const
          ).map((item) => (
            <label className="choice-item" key={item.id}>
              <input
                type="radio"
                name={`${exercise.id}-type`}
                checked={conflictType === item.id}
                onChange={() => setConflictType(item.id)}
              />
              {item.label}
            </label>
          ))}
        </fieldset>
        <fieldset className="choice-list">
          <legend>3. Выберите исправление.</legend>
          {exercise.options.map((option) => (
            <label className="choice-item" key={option.id}>
              <input
                type="radio"
                name={`${exercise.id}-fix`}
                checked={optionId === option.id}
                onChange={() => setOptionId(option.id)}
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      </div>
    </ExerciseShell>
  );
}
