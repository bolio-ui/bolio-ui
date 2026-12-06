import { useState } from 'react'
import { Container, Spacer } from '@bolio-ui/core'
import SignIn from './SignIn.tsx'
import Settings from './Settings.tsx'

function App() {
  const [email, setEmail] = useState<string | null>(null)

  return (
    <Container style={{ maxWidth: '36rem', paddingBlock: '4rem' }}>
      {email ? (
        <Settings email={email} onSignOut={() => setEmail(null)} />
      ) : (
        <SignIn onSignIn={setEmail} />
      )}
      <Spacer h={2} />
    </Container>
  )
}

export default App
