import { createHashRouter, type RouteObject } from 'react-router-dom'
import Layout from './components/Layout.tsx'
import AboutPage from './pages/AboutPage.tsx'
import EncounterPage from './pages/EncounterPage.tsx'
import BestiaryPage from './pages/BestiaryPage.tsx'
import MonsterPage from './pages/MonsterPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <BestiaryPage /> },
      { path: 'monsters/:slug', element: <MonsterPage /> },
      { path: 'encounter', element: <EncounterPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

// Hash routing: GitHub Pages has no SPA fallback, so deep links must live after the '#'.
export const router = createHashRouter(routes)
