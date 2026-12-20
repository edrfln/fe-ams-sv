import { Eye, List, Menu, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'

const LINKS = [
  { to: '/posts', label: 'All Posts', icon: List },
  { to: '/posts/new', label: 'Add New', icon: Plus },
  { to: '/preview', label: 'Preview', icon: Eye },
]

function isCurrent(to: string, pathname: string) {
  const path = pathname.replace(/\/+$/, '')
  return path === to || (to === '/posts' && path.endsWith('/edit'))
}

export function Layout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
      <header className="bg-navy p-4 text-white">
        <div className="flex items-center justify-between md:mb-4 md:px-3">
          <span className="text-lg font-semibold">Articles</span>
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-brand md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="main-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
        <nav id="main-menu" aria-label="Main" className={`${menuOpen ? 'mt-3 block' : 'hidden'} md:mt-0 md:block`}>
          <ul className="space-y-1">
            {LINKS.map(({ to, label, icon: Icon }) => {
              const current = isCurrent(to, pathname)
              return (
                <li key={to}>
                  <Link
                    to={to}
                    aria-current={current ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                      current ? 'bg-steel font-medium text-white' : 'text-slate-300 hover:bg-brand hover:text-white'
                    }`}
                  >
                    <Icon size={18} className={current ? 'text-aqua' : undefined} aria-hidden />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-4xl px-4 py-6 md:px-8 md:py-8">
        <Outlet />
      </main>
    </div>
  )
}
