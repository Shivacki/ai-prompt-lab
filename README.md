# Prompt Lab

Интерактивный портал для изучения prompt engineering. Это не набор статей с тестом в конце: упражнения стоят прямо после теоретического тезиса, поэтому читатель сразу проверяет понимание.

## Что реализовано

- **3 статьи**: «Как работают LLM», «Структура эффективного промпта», «Галлюцинации и безопасность».
- **Итоговый тест из 11 вопросов** с progress bar, суммой баллов, итоговым процентом и разбивкой по упражнениям.
- **Inline-режим**: каждое упражнение автономно и показывает локальную обратную связь.
- **Test-режим**: те же упражнения публикуют `ExerciseResult` в `QuizSession`; сессия считает общий результат.
- **8 базовых типов**: MultipleChoice, TrueFalse, FillTheBlank, OrderSteps, MatchPairs, SpotTheHallucination, PromptBuilder, CaseStudy.
- **Кастомный тип**: `ConstraintConflictLab`. Пользователь выделяет противоречащие инструкции, классифицирует конфликт и выбирает исправление. Компонент учит ревьюить промпт до его отправки.

## Технологии

- **Vite + React + TypeScript**: быстрый dev server, JSX и строгая типизация дискриминируемого union `Exercise`.
- **React Context + useReducer**: `QuizSession` получает результаты без event bus и без связи контента с тестовой страницей.
- **Vitest + React Testing Library**: unit-тесты чистой оценки и smoke-тест приложения.
- **CSS**: собственные design tokens и responsive layout без UI-фреймворка.

В текущем MVP `OrderSteps` использует кнопки «выше/ниже». Это доступная альтернатива drag-and-drop и удобный вариант для клавиатуры и touch-устройств.

## Архитектура

```text
src/
  app/                         # Навигация и страницы портала
  content/portalContent.ts     # 3 статьи, 11 вопросов, только декларативные данные
  features/exercises/
    model.ts                   # Контракты Exercise / ExerciseAnswer / ExerciseResult
    grading.ts                 # Чистые функции оценки
    ExerciseShell.tsx          # Общий lifecycle, submit/retry/feedback
    ExerciseRenderer.tsx       # Роутинг компонента по exercise.kind
    types/                     # UI каждого упражнения
  features/quiz-session/       # Context + reducer общего теста
  styles/                      # Tokens и global CSS
```

Поток данных: `Article → ExerciseRenderer → конкретный компонент → ExerciseShell → gradeExercise → QuizSession`.

## Запуск локально

Требуется Node.js 22+ LTS. 

```bash | cmd
npm install
npm run dev
```

На Windows PowerShell, где возможны проблемы с PowerShell Execution Policy, используйте `npm.cmd`.

```powershell
npm.cmd install
npm.cmd run dev
```

Откройте адрес, который напечатает Vite, обычно `http://localhost:5173`.

Дополнительные команды:

```bash | cmd
npm run build
npm run test
npm run lint
npm run format
```

## Как попробовать

1. На стартовой странице откройте любую из трёх карточек статей.
2. Прочитайте раздел и ответьте на inline-упражнение; нажмите «Проверить».
3. Посмотрите локальную обратную связь, частичные баллы и объяснение.
4. Откройте «Итоговый тест» в шапке.
5. Ответьте на 11 вопросов; progress bar и счёт обновляются после каждой проверки.
6. После ответа на все вопросы нажмите «Завершить тест», чтобы увидеть процент и баллы по каждому заданию.

## Ограничения MVP

Правильные ответы находятся на клиенте, поэтому проект подходит для обучения, но не для защищённой сертификации. `CaseStudy` использует прозрачные эвристики по структуре промпта, а не выдаёт себя за оценку реальной LLM. Для production-сертификации grading и правильные ответы должны быть на сервере.
