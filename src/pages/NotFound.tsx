import { Link } from 'react-router-dom'
import { Logo } from '../components/Brand'
import { CodeLines } from '../components/CodeLines'
import { btn } from '../components/ui'

const code = `page = routes.get(url)
if page is None:
    raise NotFound(url)`

export default function NotFound({ inApp = false }: { inApp?: boolean }) {
  return (
    <div className={`flex flex-col ${inApp ? 'px-5 py-16 sm:px-8' : 'min-h-dvh bg-paper px-5 py-6'}`}>
      {!inApp && <Logo />}
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
        <div className="overflow-hidden rounded-xl border border-line">
          <CodeLines code={code} activeLine={3} />
        </div>
        <h1 className="mt-8 text-3xl font-bold tracking-tight">This page does not exist</h1>
        <p className="mt-2 text-ink-2">The link may be old or mistyped.</p>
        <Link to={inApp ? '/app' : '/'} className={`${btn.primary} mt-6 self-start`}>
          {inApp ? 'Back to dashboard' : 'Go to the home page'}
        </Link>
      </main>
    </div>
  )
}
