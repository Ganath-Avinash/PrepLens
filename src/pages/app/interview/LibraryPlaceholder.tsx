import { Link } from 'react-router-dom'
import { PageHeader } from '../AppShell'
import { btn } from '../../../components/ui'
import type { LessonTrack } from '../../../data/lessons'

/*
  Stand-in for the Python and SQL interview question libraries, which are built separately.
  When a real library lands, point its route in App.tsx at it and delete this file.
*/
export default function LibraryPlaceholder({ track }: { track: LessonTrack }) {
  const name = track === 'python' ? 'Python' : 'SQL'
  return (
    <>
      <PageHeader title={`${name} interview questions`} description={`A library of ${name} interview questions is being added. Until then, practise with the examples and lessons for this track.`} />
      <div className="flex flex-wrap gap-2 px-5 py-6 sm:px-8">
        <Link to={`/app/gallery?track=${track}`} className={btn.primary}>Browse {name} examples</Link>
        <Link to="/app/interview" className={btn.outline}>Back to interview prep</Link>
      </div>
    </>
  )
}
