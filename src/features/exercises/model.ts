export type ExerciseKind =
  | 'multiple-choice'
  | 'true-false'
  | 'fill-blank'
  | 'order-steps'
  | 'match-pairs'
  | 'spot-hallucination'
  | 'prompt-builder'
  | 'case-study'
  | 'constraint-conflict';
export type ExerciseStatus = 'idle' | 'correct' | 'incorrect';
export interface ExerciseBase {
  id: string;
  kind: ExerciseKind;
  title?: string;
  prompt: string;
  explanation: string;
  maxPoints: number;
  retryable?: boolean;
  tags?: string[];
}
export interface Option {
  id: string;
  label: string;
}
export interface MultipleChoiceExercise extends ExerciseBase {
  kind: 'multiple-choice';
  options: Option[];
  correctOptionIds: string[];
  minSelections?: number;
  maxSelections?: number;
}
export interface TrueFalseExercise extends ExerciseBase {
  kind: 'true-false';
  statement: string;
  correct: boolean;
  falseExplanation?: string;
}
export interface FillBlankExercise extends ExerciseBase {
  kind: 'fill-blank';
  textBefore: string;
  textAfter: string;
  acceptedAnswers: string[];
  caseSensitive?: boolean;
}
export interface OrderStepsExercise extends ExerciseBase {
  kind: 'order-steps';
  items: Option[];
  correctOrder: string[];
}
export interface MatchPairsExercise extends ExerciseBase {
  kind: 'match-pairs';
  left: Option[];
  right: Option[];
  correctPairs: Record<string, string>;
}
export interface HallucinationSegment {
  id: string;
  text: string;
  isHallucination: boolean;
  rationale?: string;
}
export interface SpotHallucinationExercise extends ExerciseBase {
  kind: 'spot-hallucination';
  answerText: string;
  segments: HallucinationSegment[];
  requiredSegmentIds: string[];
}
export interface PromptBlock {
  id: string;
  type: 'role' | 'context' | 'task' | 'constraints' | 'format' | 'examples';
  label: string;
  text: string;
  required?: boolean;
}
export interface PromptBuilderExercise extends ExerciseBase {
  kind: 'prompt-builder';
  blocks: PromptBlock[];
  requiredBlockTypes: PromptBlock['type'][];
  recommendedOrder: PromptBlock['type'][];
}
export interface CaseCriterion {
  id: string;
  label: string;
  weight: number;
  patterns: string[];
  feedback: string;
}
export interface ConstraintConflictExercise extends ExerciseBase {
  kind: 'constraint-conflict';
  segments: Array<{ id: string; text: string; isConflict: boolean }>;
  conflictSegmentIds: string[];
  correctConflictType: 'volume' | 'format' | 'priority';
  options: Array<{ id: string; label: string; correct?: boolean }>;
}

export interface CaseStudyExercise extends ExerciseBase {
  kind: 'case-study';
  badPrompt: string;
  referencePrompt: string;
  criteria: CaseCriterion[];
  minWords?: number;
}
export type Exercise =
  | MultipleChoiceExercise
  | TrueFalseExercise
  | FillBlankExercise
  | OrderStepsExercise
  | MatchPairsExercise
  | SpotHallucinationExercise
  | PromptBuilderExercise
  | CaseStudyExercise
  | ConstraintConflictExercise;
export type ExerciseAnswer =
  | { kind: 'multiple-choice'; selectedIds: string[] }
  | { kind: 'true-false'; value: boolean | null }
  | { kind: 'fill-blank'; value: string }
  | { kind: 'order-steps'; order: string[] }
  | { kind: 'match-pairs'; pairs: Record<string, string> }
  | { kind: 'spot-hallucination'; selectedSegmentIds: string[] }
  | { kind: 'prompt-builder'; blockIds: string[] }
  | { kind: 'case-study'; prompt: string }
  | {
      kind: 'constraint-conflict';
      selectedSegmentIds: string[];
      conflictType: 'volume' | 'format' | 'priority' | null;
      optionId: string | null;
    };
export interface ExerciseResult {
  exerciseId: string;
  kind: ExerciseKind;
  status: 'correct' | 'incorrect';
  score: number;
  maxPoints: number;
  ratio: number;
  feedback: string[];
  answeredAt: string;
}
