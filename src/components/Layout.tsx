import { NavLink, Outlet, ScrollRestoration } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="layout">
      <header className="site-header">
        <NavLink to="/" className="brand">
          Bestiary <span className="brand-sub">for D&amp;D 5e</span>
        </NavLink>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Monsters
          </NavLink>
          <NavLink to="/encounter">Encounter</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>
          Unofficial fan project. Not approved or endorsed by Wizards of the Coast. Monster data
          from the{' '}
          <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noreferrer">
            System Reference Document 5.1
          </a>
          , licensed under{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
          .
        </p>
      </footer>
      <ScrollRestoration />
    </div>
  )
}
