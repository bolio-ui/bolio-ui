import { useEffect, useRef, useState } from 'react'
import {
  ApprovalCard,
  AppShell,
  Avatar,
  Button,
  ChatConversation,
  ChatListView,
  ChatMessage,
  ChatSource,
  ChatTool,
  ModelSelector,
  PromptInput,
  PromptSuggestion,
  Reasoning,
  Spacer,
  Text,
  TextShimmer,
  useTheme
} from '@bolio-ui/core'
import { MessageSquare, Plus } from '@bolio-ui/icons'
import {
  conversations as initial,
  models,
  suggestions,
  type ChatItem,
  type Conversation
} from './data.ts'

// This example has no model behind it. Replace this with a call to your API.
const reply = (prompt: string) =>
  `This is where the answer to "${prompt}" goes. Replace reply() in src/App.tsx with a call to your model, and stream its text into the last message.`

function App() {
  const theme = useTheme()
  const [conversations, setConversations] = useState(initial)
  const [openId, setOpenId] = useState(initial[0].id)
  const [model, setModel] = useState('swift')
  // the assistant is answering: thinking first, then typing
  const [phase, setPhase] = useState<'idle' | 'thinking' | 'typing'>('idle')
  const timer = useRef<number | undefined>(undefined)
  const open = conversations.find((item) => item.id === openId)

  useEffect(() => () => window.clearInterval(timer.current), [])

  const change = (id: string, edit: (c: Conversation) => Conversation) =>
    setConversations((all) => all.map((c) => (c.id === id ? edit(c) : c)))

  const editMessage = (
    id: string,
    messageId: string,
    edit: Partial<ChatItem>
  ) =>
    change(id, (c) => ({
      ...c,
      messages: c.messages.map((m) =>
        m.id === messageId ? { ...m, ...edit } : m
      )
    }))

  const send = (prompt: string) => {
    if (!open || !prompt.trim() || phase !== 'idle') return
    const id = open.id
    const answerId = `a${Date.now()}`
    const full = reply(prompt.trim())
    change(id, (c) => ({
      ...c,
      title: c.messages.length === 0 ? prompt.trim().slice(0, 40) : c.title,
      messages: [
        ...c.messages,
        { id: `u${Date.now()}`, role: 'user', text: prompt.trim() },
        { id: answerId, role: 'assistant', text: '' }
      ]
    }))
    setPhase('thinking')
    timer.current = window.setTimeout(() => {
      setPhase('typing')
      let shown = 0
      timer.current = window.setInterval(() => {
        shown += 4
        editMessage(id, answerId, { text: full.slice(0, shown) })
        if (shown >= full.length) {
          window.clearInterval(timer.current)
          setPhase('idle')
        }
      }, 30)
    }, 900)
  }

  const stop = () => {
    window.clearInterval(timer.current)
    window.clearTimeout(timer.current)
    setPhase('idle')
  }

  const newChat = () => {
    const id = `c${Date.now()}`
    setConversations((all) => [
      { id, title: 'New chat', time: 'Now', group: 'Today', messages: [] },
      ...all
    ])
    setOpenId(id)
  }

  return (
    <AppShell>
      <AppShell.Navbar
        style={{ width: 280, display: 'flex', flexDirection: 'column' }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 16 }}
        >
          <MessageSquare width={20} height={20} />
          <Text b my={0} style={{ flex: 1 }}>
            Assistant
          </Text>
          <Button
            auto
            scale={0.6}
            icon={<Plus />}
            onClick={newChat}
            disabled={phase !== 'idle'}
          >
            New chat
          </Button>
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: '0 8px 16px' }}>
          <ChatListView
            items={conversations.map((c) => ({
              id: c.id,
              title: c.title,
              time: c.time,
              group: c.group
            }))}
            value={openId}
            onChange={(id) => phase === 'idle' && setOpenId(id)}
            onDelete={(id) => {
              const rest = conversations.filter((c) => c.id !== id)
              setConversations(rest)
              if (id === openId && rest.length) setOpenId(rest[0].id)
            }}
          />
        </div>
      </AppShell.Navbar>

      <AppShell.Main style={{ display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 24px',
            borderBottom: `1px solid ${theme.palette.border}`
          }}
        >
          <Text h5 my={0} style={{ flex: 1 }}>
            {open ? open.title : 'No conversation'}
          </Text>
          <ModelSelector models={models} value={model} onChange={setModel} />
        </header>

        <ChatConversation style={{ flex: 1, height: 'auto', minHeight: 0 }}>
          <div style={{ width: '100%', maxWidth: 760, margin: '0 auto' }}>
            {open && open.messages.length === 0 && (
              <div style={{ textAlign: 'center', paddingTop: 64 }}>
                <Text h3>How can I help?</Text>
                <Spacer h={1} />
                <PromptSuggestion
                  suggestions={suggestions}
                  onSelect={send}
                  style={{ justifyContent: 'center' }}
                />
              </div>
            )}
            {open?.messages.map((message, index) => {
              const last = index === open.messages.length - 1
              if (message.role === 'user')
                return (
                  <ChatMessage key={message.id} role="user" mb={1.25}>
                    {message.text}
                  </ChatMessage>
                )
              return (
                <ChatMessage
                  key={message.id}
                  avatar={<Avatar text="AI" scale={0.8} />}
                  copyValue={message.text || undefined}
                  mb={1.25}
                >
                  {last && phase === 'thinking' ? (
                    <TextShimmer>Thinking</TextShimmer>
                  ) : (
                    <>
                      {message.reasoning && (
                        <Reasoning
                          duration={message.reasoning.seconds}
                          mb={0.75}
                        >
                          {message.reasoning.text}
                        </Reasoning>
                      )}
                      {message.tools?.map((tool) => (
                        <ChatTool key={tool.name} {...tool} mb={0.75} />
                      ))}
                      {message.text}
                      {message.sources && (
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 6,
                            marginTop: 8
                          }}
                        >
                          {message.sources.map((source, i) => (
                            <ChatSource
                              key={source.href}
                              index={i + 1}
                              {...source}
                            />
                          ))}
                        </div>
                      )}
                      {message.approval && (
                        <ApprovalCard
                          mt={0.75}
                          {...message.approval}
                          onApprove={() =>
                            editMessage(open.id, message.id, {
                              approval: {
                                ...message.approval!,
                                status: 'approved'
                              }
                            })
                          }
                          onReject={() =>
                            editMessage(open.id, message.id, {
                              approval: {
                                ...message.approval!,
                                status: 'rejected'
                              }
                            })
                          }
                        />
                      )}
                    </>
                  )}
                </ChatMessage>
              )
            })}
          </div>
        </ChatConversation>

        <div style={{ padding: '8px 24px 24px' }}>
          <div style={{ maxWidth: 760, margin: '0 auto' }}>
            <PromptInput
              placeholder="Ask anything"
              onSubmit={send}
              streaming={phase !== 'idle'}
              onStop={stop}
              disabled={!open}
            />
          </div>
        </div>
      </AppShell.Main>
    </AppShell>
  )
}

export default App
