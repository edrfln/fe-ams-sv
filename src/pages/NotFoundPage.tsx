import { Link } from 'react-router'
import { buttonStyles } from '../components/buttonStyles'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <title>Not found · Articles</title>
      <h1 className="text-2xl font-semibold">We couldn't find that page</h1>
      <p className="text-neutral-600">The article may have been deleted, or the link may be wrong.</p>
      <Link to="/posts" className={buttonStyles('primary')}>
        Go to All Posts
      </Link>
    </div>
  )
}
