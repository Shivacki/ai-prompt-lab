import { useMemo, useState } from 'react';
import { articles, finalQuiz, getExercise } from '../content/portalContent';
import { ExerciseRenderer } from '../features/exercises/ExerciseRenderer';
import { QuizSession } from '../features/quiz-session/QuizSession';

type View = { type: 'home' } | { type: 'article'; id: string } | { type: 'quiz' };

export function App() {
  const [view, setView] = useState<View>({ type: 'home' });
  const article = useMemo(
    () => (view.type === 'article' ? articles.find((item) => item.id === view.id) : undefined),
    [view],
  );

  return (
    <>
      <header className="site-header">
        <button className="brand" onClick={() => setView({ type: 'home' })}>
          <span className="eyebrow">Interactive learning portal</span>
          <strong>Prompt Lab</strong>
        </button>
        <nav aria-label="Основная навигация">
          <button
            className={view.type === 'home' ? 'nav-active' : ''}
            onClick={() => setView({ type: 'home' })}
          >
            Статьи
          </button>
          <button
            className={view.type === 'quiz' ? 'nav-active' : ''}
            onClick={() => setView({ type: 'quiz' })}
          >
            Итоговый тест
          </button>
        </nav>
      </header>
      {view.type === 'home' && (
        <main className="article">
          <p className="lead">
            Теория и практика идут вместе: прочитайте идею, выполните короткое упражнение и сразу
            получите объяснение.
          </p>
          <h1>Изучайте prompt engineering на практике</h1>
          <div className="article-grid">
            {articles.map((item) => (
              <article className="article-card" key={item.id}>
                <p className="eyebrow">{item.readingTime}</p>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <button onClick={() => setView({ type: 'article', id: item.id })}>
                  Открыть статью
                </button>
              </article>
            ))}
          </div>
          <section className="cta">
            <h2>Готовы проверить себя?</h2>
            <p>Итоговый тест содержит 11 вопросов разных типов и считает общий результат.</p>
            <button onClick={() => setView({ type: 'quiz' })}>Начать итоговый тест</button>
          </section>
        </main>
      )}
      {article && (
        <main className="article">
          <button className="back-link" onClick={() => setView({ type: 'home' })}>
            ← Ко всем статьям
          </button>
          <p className="eyebrow">{article.readingTime}</p>
          <h1>{article.title}</h1>
          <p className="lead">{article.description}</p>
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.exerciseIds.map((id) => (
                <ExerciseRenderer key={id} exercise={getExercise(id)} />
              ))}
            </section>
          ))}
        </main>
      )}
      {view.type === 'quiz' && (
        <QuizSession title="Итоговый тест: основы prompt engineering" exercises={finalQuiz} />
      )}
    </>
  );
}
