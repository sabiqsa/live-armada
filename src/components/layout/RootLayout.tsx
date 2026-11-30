import { Outlet } from 'react-router'
import { AppHeader } from './AppHeader'
import { PageContainer } from './PageContainer'

export function RootLayout() {
  return (
    <>
      <AppHeader />
      <PageContainer>
        <Outlet />
      </PageContainer>
    </>
  )
}
