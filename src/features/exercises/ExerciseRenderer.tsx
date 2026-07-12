import type { Exercise } from './model';
import {
  MultipleChoice,
  TrueFalse,
  FillBlank,
  OrderSteps,
  MatchPairs,
  SpotHallucination,
  PromptBuilder,
  CaseStudy,
} from './types';
import { ConstraintConflictLab } from './types/ConstraintConflictLab';
export function ExerciseRenderer({ exercise }: { exercise: Exercise }) {
  switch (exercise.kind) {
    case 'multiple-choice':
      return <MultipleChoice exercise={exercise} />;
    case 'true-false':
      return <TrueFalse exercise={exercise} />;
    case 'fill-blank':
      return <FillBlank exercise={exercise} />;
    case 'order-steps':
      return <OrderSteps exercise={exercise} />;
    case 'match-pairs':
      return <MatchPairs exercise={exercise} />;
    case 'spot-hallucination':
      return <SpotHallucination exercise={exercise} />;
    case 'prompt-builder':
      return <PromptBuilder exercise={exercise} />;
    case 'case-study':
      return <CaseStudy exercise={exercise} />;
    case 'constraint-conflict':
      return <ConstraintConflictLab exercise={exercise} />;
  }
}
