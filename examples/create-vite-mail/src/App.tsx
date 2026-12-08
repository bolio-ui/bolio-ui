import { useState } from 'react'
import {
  ActionBar,
  AppShell,
  Avatar,
  Button,
  Checkbox,
  EmptyState,
  Input,
  Navbar,
  Sidebar,
  Tag,
  Text,
  useTheme,
  useToasts
} from '@bolio-ui/core'
import {
  Archive,
  CornerUpLeft,
  Edit,
  File,
  Inbox,
  Mail,
  Search,
  Send,
  Star,
  Trash2
} from '@bolio-ui/icons'
import { messages as initial, type Folder, type Message } from './data.ts'

const folders: Array<{ id: Folder; name: string; icon: React.ReactNode }> = [
  { id: 'inbox', name: 'Inbox', icon: <Inbox /> },
  { id: 'starred', name: 'Starred', icon: <Star /> },
  { id: 'sent', name: 'Sent', icon: <Send /> },
  { id: 'drafts', name: 'Drafts', icon: <File /> },
  { id: 'archive', name: 'Archive', icon: <Archive /> },
  { id: 'trash', name: 'Trash', icon: <Trash2 /> }
]

const labelType = {
  Work: 'primary',
  Billing: 'warning',
  Personal: 'success'
} as const

function App() {
  const theme = useTheme()
  const { setToast } = useToasts()
  const [messages, setMessages] = useState(initial)
  const [folder, setFolder] = useState<Folder>('inbox')
  const [openId, setOpenId] = useState<string | null>('1')
  const [selected, setSelected] = useState<string[]>([])
  const [search, setSearch] = useState('')

  const inFolder = (message: Message, id: Folder) =>
    id === 'starred'
      ? message.starred && message.folder !== 'trash'
      : message.folder === id
  const list = messages.filter(
    (message) =>
      inFolder(message, folder) &&
      `${message.from} ${message.subject} ${message.body}`
        .toLowerCase()
        .includes(search.toLowerCase())
  )
  const open = messages.find((message) => message.id === openId)
  const unread = messages.filter((m) => m.folder === 'inbox' && !m.read).length

  const update = (ids: string[], change: Partial<Message>) =>
    setMessages((all) =>
      all.map((message) =>
        ids.includes(message.id) ? { ...message, ...change } : message
      )
    )

  const move = (ids: string[], to: Message['folder'], text: string) => {
    update(ids, { folder: to })
    setSelected([])
    if (openId && ids.includes(openId)) setOpenId(null)
    setToast({ text, type: 'success' })
  }

  const read = (message: Message) => {
    setOpenId(message.id)
    if (!message.read) update([message.id], { read: true })
  }

  return (
    <AppShell>
      <AppShell.Header>
        <Navbar
          brand={
            <>
              <Mail width={20} height={20} /> Mail
            </>
          }
          actions={
            <>
              <Input
                icon={<Search />}
                placeholder="Search mail"
                aria-label="Search mail"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                clearable
              />
              <Avatar text="AS" />
            </>
          }
        />
      </AppShell.Header>

      <AppShell.Navbar>
        <Sidebar
          collapsible
          header={
            <Button
              type="primary"
              icon={<Edit />}
              w="100%"
              onClick={() => setToast({ text: 'The editor opens here' })}
            >
              Compose
            </Button>
          }
        >
          <Sidebar.Section title="Mailboxes">
            {folders.map((item) => (
              <Sidebar.Item
                key={item.id}
                icon={item.icon}
                active={folder === item.id}
                badge={item.id === 'inbox' && unread > 0 ? unread : undefined}
                onClick={() => {
                  setFolder(item.id)
                  setSelected([])
                }}
              >
                {item.name}
              </Sidebar.Item>
            ))}
          </Sidebar.Section>
        </Sidebar>
      </AppShell.Navbar>

      <AppShell.Main>
        <div style={{ display: 'flex', height: '100%' }}>
          <section
            aria-label="Messages"
            style={{
              width: 360,
              flex: 'none',
              overflow: 'auto',
              borderInlineEnd: `1px solid ${theme.palette.border}`
            }}
          >
            {list.length === 0 && (
              <EmptyState
                title="Nothing here"
                description={
                  search
                    ? 'No message matches your search. Try other words.'
                    : 'Messages you move here show up in this list.'
                }
              />
            )}
            {list.map((message) => (
              <div
                key={message.id}
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  padding: '12px 16px',
                  borderBottom: `1px solid ${theme.palette.border}`,
                  background:
                    message.id === openId
                      ? theme.palette.accents_2
                      : 'transparent'
                }}
              >
                <Checkbox
                  aria-label={`Select ${message.subject}`}
                  checked={selected.includes(message.id)}
                  onChange={(event) =>
                    setSelected(
                      event.target.checked
                        ? [...selected, message.id]
                        : selected.filter((id) => id !== message.id)
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() => read(message)}
                  aria-current={message.id === openId ? 'true' : undefined}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: 0,
                    font: 'inherit',
                    color: 'inherit',
                    textAlign: 'start',
                    background: 'none',
                    border: 0,
                    cursor: 'pointer'
                  }}
                >
                  <span
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: message.read ? 400 : 700
                    }}
                  >
                    <span>{message.from}</span>
                    <span
                      style={{ color: theme.palette.accents_5, fontSize: 12 }}
                    >
                      {message.time}
                    </span>
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontSize: 14,
                      fontWeight: message.read ? 400 : 600
                    }}
                  >
                    {message.subject}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      overflow: 'hidden',
                      fontSize: 13,
                      color: theme.palette.accents_5,
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {message.body}
                  </span>
                </button>
              </div>
            ))}
          </section>

          <article
            style={{ flex: 1, minWidth: 0, overflow: 'auto', padding: 24 }}
          >
            {open ? (
              <>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Text h3 my={0} style={{ flex: 1 }}>
                    {open.subject}
                  </Text>
                  {open.label && (
                    <Tag type={labelType[open.label]}>{open.label}</Tag>
                  )}
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'center',
                    margin: '16px 0 24px'
                  }}
                >
                  <Avatar text={open.from.slice(0, 2).toUpperCase()} />
                  <div style={{ flex: 1 }}>
                    <Text p b my={0}>
                      {open.from}
                    </Text>
                    <Text p small my={0} type="secondary">
                      {open.email} · {open.time}
                    </Text>
                  </div>
                  <Button
                    auto
                    scale={0.7}
                    icon={<Star />}
                    aria-pressed={open.starred}
                    aria-label={open.starred ? 'Unstar' : 'Star'}
                    onClick={() =>
                      update([open.id], { starred: !open.starred })
                    }
                  />
                </div>
                <Text p style={{ lineHeight: 1.7 }}>
                  {open.body}
                </Text>
                <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
                  <Button auto icon={<CornerUpLeft />}>
                    Reply
                  </Button>
                  <Button
                    auto
                    icon={<Archive />}
                    onClick={() =>
                      move([open.id], 'archive', 'Message archived')
                    }
                  >
                    Archive
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                title="No message open"
                description="Pick a message from the list to read it here."
              />
            )}
          </article>
        </div>

        <ActionBar count={selected.length} onClear={() => setSelected([])}>
          <Button
            auto
            scale={0.6}
            onClick={() => {
              update(selected, { read: true })
              setSelected([])
            }}
          >
            Mark as read
          </Button>
          <Button
            auto
            scale={0.6}
            onClick={() => move(selected, 'archive', 'Messages archived')}
          >
            Archive
          </Button>
          <Button
            auto
            scale={0.6}
            type="error"
            onClick={() =>
              move(selected, 'trash', 'Messages moved to the trash')
            }
          >
            Delete
          </Button>
        </ActionBar>
      </AppShell.Main>
    </AppShell>
  )
}

export default App
