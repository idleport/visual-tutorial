import { useId, useState } from 'react';
// @ts-ignore CSS Modules are resolved by the Docusaurus bundler, not by tsc.
import styles from './Quiz.module.css';
import MathText from './MathText';

export type QuizQuestion = {
  q: string;
  options: string[];
  answer: number;
  explain: string;
};

type QuizProps = {
  questions: QuizQuestion[];
  title?: string;
  id?: string;
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function optionLetter(index: number): string {
  return LETTERS[index] ?? String(index + 1);
}

function emptyAnswers(count: number): number[] {
  return Array.from({ length: count }, () => -1);
}

function answerIndex(question: QuizQuestion): number {
  const { answer, options } = question;
  return Number.isInteger(answer) && answer >= 0 && answer < options.length
    ? answer
    : -1;
}

export default function Quiz({
  questions,
  title = '随堂小测',
  id,
}: QuizProps) {
  const reactId = useId();
  const uid = reactId.replace(/[^a-zA-Z0-9_-]/g, '');
  const total = questions.length;
  const [answers, setAnswers] = useState<number[]>(() => emptyAnswers(total));

  const picked = answers.length === total ? answers : emptyAnswers(total);
  const answeredCount = picked.reduce(
    (count, choice) => count + (choice >= 0 ? 1 : 0),
    0,
  );
  const correctCount = picked.reduce((count, choice, index) => {
    const question = questions[index];
    return (
      count +
      (choice >= 0 && question && choice === answerIndex(question) ? 1 : 0)
    );
  }, 0);
  const allAnswered = total > 0 && answeredCount === total;
  const allCorrect = allAnswered && correctCount === total;

  const choose = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => {
      const base = prev.length === total ? prev : emptyAnswers(total);
      if ((base[questionIndex] ?? -1) >= 0) return prev;
      return base.map((value, index) =>
        index === questionIndex ? optionIndex : value,
      );
    });
  };

  const resetOne = (questionIndex: number) => {
    setAnswers((prev) => {
      const base = prev.length === total ? prev : emptyAnswers(total);
      return base.map((value, index) =>
        index === questionIndex ? -1 : value,
      );
    });
  };

  const resetAll = () => setAnswers(emptyAnswers(total));

  if (total === 0) return null;

  return (
    <section className={styles.quiz} id={id} aria-labelledby={`${uid}-title`}>
      <header className={styles.head}>
        <p className={styles.kicker}>QUICK CHECK</p>
        <div className={styles.headRow}>
          <h2 className={styles.title} id={`${uid}-title`}>
            {title}
          </h2>
          <p
            className={styles.score}
            aria-label={`答题进度：已答 ${answeredCount} 题，共 ${total} 题；答对 ${correctCount} 题`}
          >
            已答 {answeredCount} / {total} · 答对 {correctCount}
          </p>
        </div>
        <p className={styles.subtitle}>选一个答案，立刻看解析。可以反复重做。</p>
      </header>

      {questions.map((question, questionIndex) => {
        const chosen = picked[questionIndex] ?? -1;
        const answered = chosen >= 0;
        const correct = answerIndex(question);
        const isCorrect = answered && chosen === correct;
        const questionTitleId = `${uid}-q${questionIndex + 1}`;
        const explainId = `${uid}-explain-${questionIndex + 1}`;

        return (
          <article
            className={styles.question}
            key={`${questionIndex}-${question.q}`}
            aria-labelledby={questionTitleId}
          >
            <p className={styles.qHead} id={questionTitleId}>
              <span className={styles.num} aria-hidden="true">
                {String(questionIndex + 1).padStart(2, '0')}
              </span>
              <span className={styles.qText}>
                <MathText text={question.q} />
              </span>
            </p>

            <div
              className={styles.options}
              role="group"
              aria-labelledby={questionTitleId}
            >
              {question.options.map((option, optionIndex) => {
                const letter = optionLetter(optionIndex);
                const isChosen = chosen === optionIndex;
                const isRightOption = answered && optionIndex === correct;
                const isWrongOption =
                  answered && isChosen && optionIndex !== correct;
                const classNames = [
                  styles.option,
                  answered ? styles.locked : '',
                  isRightOption ? styles.correct : '',
                  isWrongOption ? styles.wrong : '',
                  answered && !isRightOption && !isWrongOption
                    ? styles.dim
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={letter}
                    type="button"
                    className={classNames}
                    aria-pressed={isChosen}
                    aria-disabled={answered || undefined}
                    aria-describedby={answered ? explainId : undefined}
                    onClick={() => choose(questionIndex, optionIndex)}
                  >
                    <span className={styles.badge}>{letter}</span>
                    <span className={styles.optionText}>
                      <MathText text={option} />
                    </span>
                    {isRightOption ? (
                      <span className={styles.flagOk}>&#10003; 正确</span>
                    ) : null}
                    {isWrongOption ? (
                      <span className={styles.flagBad}>&#10005; 你的选择</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className={styles.explainWrap} aria-live="polite">
              {answered ? (
                <div className={styles.explain} id={explainId}>
                  <span className={styles.explainLabel}>解析</span>
                  <p className={styles.explainText}>
                    <MathText text={question.explain} />
                  </p>
                </div>
              ) : null}
            </div>

            {answered ? (
              <div className={styles.qFoot}>
                <span
                  className={isCorrect ? styles.verdictOk : styles.verdictBad}
                >
                  {isCorrect ? '这题拿下了' : '先读解析，再重做本题'}
                </span>
                <button
                  type="button"
                  className={styles.redo}
                  onClick={() => resetOne(questionIndex)}
                >
                  重做本题
                </button>
              </div>
            ) : null}
          </article>
        );
      })}

      {allAnswered ? (
        <div className={styles.result} role="status">
          <p className={styles.resultText}>
            {allCorrect
              ? `${total} 题全对，漂亮。`
              : `答对 ${correctCount} / ${total}。把解析再读一遍，回来重做错题。`}
          </p>
          <button type="button" className={styles.allRedo} onClick={resetAll}>
            全部重做
          </button>
        </div>
      ) : null}
    </section>
  );
}
