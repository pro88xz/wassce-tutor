// Paper 2 (theory) questions on a topic's questions page, each with its model
// answer folded under it (src/content/theory-questions.ts). The answer is in
// the HTML even while folded, so search engines read it, as with the objective
// questions' working (QuestionCard).
import { Lightbulb, PenLine } from 'lucide-react'
import { QuestionMarkdown } from '@/components/QuestionMarkdown'
import type { TheoryQuestion } from '@/content/theory-questions'

export function TheoryQuestions({ questions, topic }: { questions: TheoryQuestion[]; topic: string }) {
  if (questions.length === 0) return null
  return (
    <section className="space-y-4" aria-labelledby="theory">
      <div className="space-y-2">
        <h2 id="theory" className="flex items-center gap-2 text-2xl font-bold">
          <PenLine className="h-5 w-5 text-primary" aria-hidden /> {topic}: theory questions (Paper 2)
        </h2>
        <p className="max-w-3xl text-muted-foreground">
          Write your answer on paper first, showing every step, then open the model answer. In Paper 2 the examiners give marks for the working,
          not only the final answer.
        </p>
      </div>
      <ol className="space-y-5">
        {questions.map((q, i) => (
          <li key={q.id} id={q.id} className="site-card scroll-mt-24 p-5 sm:p-6">
            <h3 className="flex flex-wrap items-baseline justify-between gap-2 text-xs font-bold uppercase tracking-[.14em] text-muted-foreground">
              <span>Theory question {i + 1}</span>
              <span className="normal-case tracking-normal">{q.marks} marks</span>
            </h3>
            <QuestionMarkdown content={q.question} className="question-md mt-2 text-[17px] leading-relaxed" />
            <details className="group mt-4 rounded-xl border border-primary/20 bg-brand-soft/40">
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold text-primary [&::-webkit-details-marker]:hidden">
                <Lightbulb className="h-4 w-4" aria-hidden /> <span className="group-open:hidden">Show the model answer</span>
                <span className="hidden group-open:inline">Hide the model answer</span>
              </summary>
              <div className="border-t border-primary/15 px-4 pb-4 pt-3">
                <QuestionMarkdown content={q.answer} className="question-md leading-relaxed" />
              </div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  )
}
