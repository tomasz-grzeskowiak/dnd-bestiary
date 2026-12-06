import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section>
      <h1>Nothing lurks here</h1>
      <p>
        This page does not exist. <Link to="/">Back to the monsters</Link>.
      </p>
    </section>
  )
}
