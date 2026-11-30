import { createBrowserRouter, type RouteObject } from 'react-router'
import { RootLayout } from '@/components/layout/RootLayout'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { VehiclesPage } from '@/pages/VehiclesPage'

/** Diekspor terpisah supaya bisa diuji dengan createMemoryRouter */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <VehiclesPage /> },
      // URL lain apa pun → halaman 404 berbahasa Indonesia (header tetap tampil)
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
