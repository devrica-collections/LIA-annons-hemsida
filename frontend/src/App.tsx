import { useEffect, useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { apiRequest, HttpError } from './services/api.ts'
import './App.css'

function Account() {
  const { getAccessTokenSilently, logout, user } = useAuth0()
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function openAccount() {
      try {
        const token = await getAccessTokenSilently()
        if (controller.signal.aborted) return
        await apiRequest('/auth/session', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        if (!controller.signal.aborted) setReady(true)
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err instanceof HttpError && err.status === 409
          ? err.message
          : 'Det gick inte att öppna kontot. Försök igen eller logga ut.')
      }
    }
    void openAccount()
    return () => controller.abort()
  }, [getAccessTokenSilently])

  return (
    <>
      <h1>Mitt konto</h1>
      {error ? (
        <>
          <p role="alert">{error}</p>
          <button onClick={() => window.location.reload()}>Försök igen</button>
        </>
      ) : (
        <p role="status">{ready ? `Inloggad som ${user?.email}` : 'Öppnar ditt konto …'}</p>
      )}
      <button onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>
        Logga ut
      </button>
    </>
  )
}

function App() {
  const { isLoading, isAuthenticated, loginWithRedirect, error, user } = useAuth0()
  return (
    <main className="account">
      {isLoading ? <p role="status">Laddar …</p> : isAuthenticated && user ? (
        <Account key={user.sub} />
      ) : (
        <>
          <h1>Logga in</h1>
          <p>Du får en engångskod via mejl. Första gången skapas ditt konto automatiskt.</p>
          {error && <p role="alert">Inloggningen misslyckades. Försök igen.</p>}
          <button onClick={() => loginWithRedirect({ authorizationParams: { connection: 'email' } })}>
            Fortsätt med e-post
          </button>
        </>
      )}
    </main>
  )
}

export default App
