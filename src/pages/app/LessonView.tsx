import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import { PreviewNote } from './AppShell'
import { btn } from '../../components/ui'
import { BankScene } from '../../components/BankScene'
import { Quiz } from '../../components/Quiz'
import { SqlScene } from '../../components/SqlScene'
import { JoinScene } from '../../components/dbms/JoinScene'
import { NormalizeScene } from '../../components/dbms/NormalizeScene'
import { IndexScene } from '../../components/dbms/IndexScene'
import { CRUD_SEED, CRUD_STEPS, lessonContent } from '../../data/lessonContent'
import { CodeLines } from '../../components/CodeLines'
import { DsaScene } from '../../components/DsaScene'
import { dsaScenes } from '../../data/dsaScenes'
import { lessonBySlug, lessons } from '../../data/lessons'
import { useAuth } from '../../lib/auth'
import { getCompleted, setCompleted } from '../../lib/progress'
import { recordQuiz } from '../../progress/store'
import { recordLessonAnswer } from '../../progress/revision'
import NotFound from '../NotFound'
import { PRO_LESSONS, usePlan } from '../../lib/plans'
import { PlanNote } from '../../components/PlanNote'

export default function LessonView() {
  const { slug } = useParams()
  const { user } = useAuth()
  const lesson = lessonBySlug(slug)
  // Bumped after a toggle so progress is re-read from storage (works across lesson changes too).
  const [, refresh] = useState(0)

  const { plan, limits } = usePlan()
  if (!lesson || !user) return <NotFound inApp />
  const done = getCompleted(user.id).includes(lesson.slug)

  const idx = lessons.indexOf(lesson)
  const prev = lessons[idx - 1]
  const next = lessons[idx + 1]
  const content = lessonContent[lesson.slug] ?? {}
  const scenes = dsaScenes[lesson.slug]
  const tool = lesson.track === 'python' ? '/app/dsa/playground' : '/app/dbms/playground'

  const toggleDone = () => {
    setCompleted(user.id, lesson.slug, !done)
    refresh((n) => n + 1)
  }

  if (PRO_LESSONS.includes(lesson.slug) && !limits.advanced) {
    return (
      <article className="mx-auto max-w-3xl px-5 py-7 sm:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-2">{lesson.summary}</p>
        <div className="mt-6">
          <PlanNote plan={plan}>Advanced SQL lessons, window functions and recursion, are part of the Pro plan.</PlanNote>
        </div>
      </article>
    )
  }

  return (
    <article className="mx-auto max-w-3xl px-5 py-7 sm:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
        <Link to={lesson.track === 'python' ? '/app/dsa/learn' : '/app/dbms/learn'} className="hover:text-ink">{lesson.track === 'python' ? 'DSA' : 'DBMS'}</Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page">{lesson.title}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-2">{lesson.summary}</p>
      <p className="mt-2 text-sm text-ink-3">
        {lesson.track === 'python' ? 'Python' : 'SQL'}, about {lesson.minutes} minutes
      </p>

      {content.intro?.map((para) => (
        <p key={para} className="mt-5 max-w-[65ch] leading-relaxed text-ink-2">{para}</p>
      ))}
      {!content.intro && !content.quiz && (
        <div className="mt-6">
          <PreviewNote>Preview: the lesson text and check question are still being written.</PreviewNote>
        </div>
      )}

      {(content.scene || content.sqlScene || scenes) && (
        <section className="mt-8" aria-labelledby="watch">
          <h2 id="watch" className="mb-3 text-xl font-semibold">Watch it</h2>
          {scenes ? (
            <DsaScene scenes={scenes} />
          ) : content.sqlScene ? (
            <SqlScene key={lesson.slug} {...content.sqlScene} />
          ) : content.scene === 'crud' ? (
            <SqlScene seed={CRUD_SEED} steps={CRUD_STEPS} title="CRUD on a books table" />
          ) : content.scene === 'join' ? (
            <JoinScene />
          ) : content.scene === 'normalize' ? (
            <NormalizeScene />
          ) : content.scene === 'index' ? (
            <IndexScene />
          ) : (
            <BankScene />
          )}
          {content.facts && (
            <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {content.facts.map(([term, text]) => (
                <div key={term}>
                  <dt className="font-mono text-[13px] font-semibold">{term}</dt>
                  <dd className="text-ink-2">{text}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-semibold">By the end you can</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {lesson.outcomes.map((o) => (
            <li key={o} className="flex items-start gap-2.5 text-ink-2">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-keep" aria-hidden="true" />
              {o}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Try it</h2>
        <p className="mt-2 text-ink-2">Open this program in the visualizer and step through it before you read the explanation.</p>
        <div className="mt-4 overflow-hidden rounded-xl border border-line">
          <CodeLines code={lesson.starter} lang={lesson.track} />
        </div>
        <Link to={`${tool}?lesson=${lesson.slug}`} className={`${btn.primary} mt-4`}>
          Open in the {lesson.track === 'python' ? 'DSA' : 'DBMS'} playground
        </Link>
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-semibold">Check your understanding</h2>
        <p className="mb-4 mt-1 text-sm text-ink-3">
          Questions you miss come back on the <Link to="/app/revision" className="text-trace hover:underline">Revision</Link> page after 1, 3 and 7 days.
        </p>
        {content.quiz ? (
          <Quiz key={lesson.slug} questions={content.quiz} onAnswer={(i, correct) => recordLessonAnswer(user.id, lesson.slug, i, content.quiz![i], correct)} onComplete={(score) => {
            recordQuiz(user.id, lesson.slug, score, content.quiz!.length)
            if (score === content.quiz!.length && !done) toggleDone()
          }} />
        ) : (
          <p className="text-ink-2">A short question goes here, answered by predicting what the program does next.</p>
        )}
        <button type="button" onClick={toggleDone} className={`${done ? btn.outline : btn.ink} mt-5`} aria-pressed={done}>
          {done ? 'Marked as done. Undo' : 'Mark lesson as done'}
        </button>
      </section>

      <nav aria-label="Lesson navigation" className="mt-10 flex justify-between gap-4 border-t border-line pt-6">
        {prev ? (
          <Link to={`/app/lessons/${prev.slug}`} className={btn.ghost}>
            <ChevronLeft className="size-4" aria-hidden="true" />
            {prev.title}
          </Link>
        ) : <span />}
        {next && (
          <Link to={`/app/lessons/${next.slug}`} className={btn.ghost}>
            {next.title}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  )
}
