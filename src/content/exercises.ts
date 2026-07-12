import type { Exercise } from '../features/exercises/model';
export const inlineExercises: Exercise[] = [
  {
    id: 'llm-next-token',
    kind: 'multiple-choice',
    title: 'Проверка интуиции',
    prompt: 'Что точнее описывает базовый принцип генерации LLM?',
    maxPoints: 1,
    correctOptionIds: ['b'],
    options: [
      { id: 'a', label: 'Модель достаёт готовый факт из внутренней базы.' },
      { id: 'b', label: 'Модель последовательно оценивает вероятное продолжение текста.' },
      { id: 'c', label: 'Модель всегда ищет ответ в интернете.' },
    ],
    explanation:
      'LLM строит продолжение по токенам. Убедительный текст не становится от этого проверенным фактом.',
  },
  {
    id: 'hallucination-fact',
    kind: 'spot-hallucination',
    title: 'Найдите галлюцинацию',
    prompt: 'Выделите фрагмент, который нельзя принимать как факт без проверки источника.',
    maxPoints: 2,
    answerText: '',
    requiredSegmentIds: ['claim'],
    segments: [
      { id: 'intro', text: 'Компания выпустила новый продукт. ', isHallucination: false },
      {
        id: 'claim',
        text: 'Он гарантированно снижает расходы на 70% у любого бизнеса. ',
        isHallucination: true,
        rationale: 'Абсолютное и непроверенное утверждение требует источника.',
      },
      {
        id: 'advice',
        text: 'Перед решением нужно запросить источники и условия исследования.',
        isHallucination: false,
      },
    ],
    explanation:
      'Галлюцинация часто выглядит убедительно: проверяйте числа, ссылки, даты и абсолютные обещания.',
  },
  {
    id: 'fill-context',
    kind: 'fill-blank',
    title: 'Заполните пропуск',
    prompt: 'Вставьте ключевой компонент хорошего промпта.',
    maxPoints: 1,
    textBefore: 'Чтобы модель учитывала исходные данные, добавьте ',
    textAfter: '.',
    acceptedAnswers: ['контекст'],
    explanation:
      'Контекст описывает вводные данные, аудиторию, ограничения и важные условия задачи.',
  },
  {
    id: 'order-prompt',
    kind: 'order-steps',
    title: 'Соберите порядок',
    prompt: 'Расположите части промпта в рекомендуемой последовательности.',
    maxPoints: 3,
    items: [
      { id: 'format', label: 'Формат результата' },
      { id: 'task', label: 'Задача' },
      { id: 'role', label: 'Роль' },
      { id: 'context', label: 'Контекст' },
    ],
    correctOrder: ['role', 'context', 'task', 'format'],
    explanation:
      'Практичный каркас: роль → контекст → задача → формат. Ограничения обычно идут после задачи или контекста.',
  },
  {
    id: 'match-terms',
    kind: 'match-pairs',
    title: 'Сопоставьте термины',
    prompt: 'Соедините понятие и определение.',
    maxPoints: 3,
    left: [
      { id: 'role', label: 'Роль' },
      { id: 'context', label: 'Контекст' },
      { id: 'constraint', label: 'Ограничение' },
    ],
    right: [
      { id: 'r1', label: 'Условия и исходные данные задачи' },
      { id: 'r2', label: 'Граница: что нельзя делать или утверждать' },
      { id: 'r3', label: 'Перспектива или функция, в которой отвечает модель' },
    ],
    correctPairs: { role: 'r3', context: 'r1', constraint: 'r2' },
    explanation: 'Эти части уменьшают неопределённость запроса и делают результат контролируемее.',
  },
  {
    id: 'true-safety',
    kind: 'true-false',
    title: 'Безопасность',
    prompt: 'Оцените утверждение.',
    maxPoints: 1,
    statement:
      'В промпт можно без ограничений вставлять пароли и персональные данные, если ответ нужен только вам.',
    correct: false,
    falseExplanation:
      'Не передавайте секреты и персональные данные без законного основания, минимизации данных и понимания политики выбранного сервиса.',
    explanation: 'Безопасный промпт использует обезличенные или тестовые данные.',
  },
  {
    id: 'prompt-builder',
    kind: 'prompt-builder',
    title: 'Соберите промпт',
    prompt: 'Выберите необходимые блоки и расположите их логично.',
    maxPoints: 4,
    blocks: [
      { id: 'role', type: 'role', label: 'Роль', text: 'Ты — специалист поддержки.' },
      {
        id: 'context',
        type: 'context',
        label: 'Контекст',
        text: 'Клиент получил повреждённый товар.',
      },
      { id: 'task', type: 'task', label: 'Задача', text: 'Подготовь вежливый ответ.' },
      {
        id: 'constraints',
        type: 'constraints',
        label: 'Ограничения',
        text: 'Не обещай возврат до проверки заказа.',
      },
      {
        id: 'format',
        type: 'format',
        label: 'Формат',
        text: 'Два абзаца и список следующих шагов.',
      },
      {
        id: 'noise',
        type: 'examples',
        label: 'Нерелевантный блок',
        text: 'Напиши стихотворение о космосе.',
      },
    ],
    requiredBlockTypes: ['role', 'context', 'task', 'constraints', 'format'],
    recommendedOrder: ['role', 'context', 'task', 'constraints', 'format'],
    explanation:
      'Проверьте, что есть роль, контекст, задача, ограничения и формат, а ненужные инструкции исключены.',
  },
  {
    id: 'case-support',
    kind: 'case-study',
    title: 'Улучшите неопределённый промпт',
    prompt: 'Перепишите плохой промпт для безопасного ответа клиенту.',
    maxPoints: 5,
    minWords: 25,
    badPrompt: 'Напиши ответ клиенту по поводу возврата.',
    referencePrompt:
      'Ты — специалист поддержки интернет-магазина.\nКонтекст: клиент сообщает, что товар пришёл с повреждением.\nЗадача: подготовь вежливый ответ на русском языке.\nОграничения: не обещай возврат средств до проверки заказа; запроси номер заказа и фото повреждения.\nФормат: два коротких абзаца, затем список из двух следующих шагов.',
    criteria: [
      {
        id: 'role',
        label: 'Указана роль',
        weight: 1,
        patterns: ['ты\s*[—-]\s*(специалист|менеджер|оператор)', 'роль'],
        feedback: 'Добавьте роль, например «специалист поддержки».',
      },
      {
        id: 'context',
        label: 'Есть контекст',
        weight: 1,
        patterns: ['клиент', 'товар', 'поврежд', 'заказ'],
        feedback: 'Опишите важные исходные данные.',
      },
      {
        id: 'task',
        label: 'Есть конкретная задача',
        weight: 1,
        patterns: ['подготов', 'напиши', 'состав', 'ответ'],
        feedback: 'Укажите действие и ожидаемый артефакт.',
      },
      {
        id: 'constraints',
        label: 'Есть ограничения',
        weight: 1,
        patterns: ['не\s+обещай', 'не\s+утверждай', 'огранич', 'запроси'],
        feedback: 'Определите границы и уточняющие действия.',
      },
      {
        id: 'format',
        label: 'Задан формат',
        weight: 1,
        patterns: ['формат', 'абзац', 'список', 'пункт'],
        feedback: 'Укажите структуру или форму результата.',
      },
    ],
    explanation: 'Эвристика оценивает структуру промпта, а не фактическое качество ответа модели.',
  },
];
export const quizExercises = inlineExercises;
