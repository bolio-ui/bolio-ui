import ChatMessage from '.'

export default function Example() {
  return (
    <>
      <ChatMessage role="user">How do I reset my password?</ChatMessage>
      <ChatMessage copyValue="Open Settings, then Security, then Reset password.">
        Open Settings, then Security, then Reset password.
      </ChatMessage>
      <ChatMessage loading />
    </>
  )
}
