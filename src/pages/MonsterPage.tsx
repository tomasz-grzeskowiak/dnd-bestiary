import { Link, useParams } from 'react-router-dom'

export default function MonsterPage() {
  const { slug } = useParams()
  return (
    <section>
      <Link to="/">← All monsters</Link>
      <h1>{slug}</h1>
      <p className="muted">Stat block coming soon.</p>
    </section>
  )
}
