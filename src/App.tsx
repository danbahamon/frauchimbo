import { PrintSheet, ShareModal } from './components/chrome'
import { Shell, StudentShell } from './screens/Shell'
import { Onboarding } from './screens/Onboarding'
import { Provider, useStore } from './state'

function Frame() {
  const { data, teacher } = useStore()
  const useStudio = Boolean(data.profile) && teacher
  return (
    <>
      <div className={useStudio ? 'app studio' : 'app solo'}>
        {!data.profile ? (
          <main className="stage"><div className="sheet"><Onboarding /></div></main>
        ) : teacher ? (
          <Shell />
        ) : (
          <StudentShell />
        )}
      </div>
      <PrintSheet />
      <ShareModal />
    </>
  )
}

export function App() {
  return (
    <Provider>
      <Frame />
    </Provider>
  )
}
