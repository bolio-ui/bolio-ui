import { useState } from 'react'
import {
  ActionBar,
  AppShell,
  Avatar,
  Button,
  Card,
  DataGrid,
  Grid,
  Kanban,
  Navbar,
  Sidebar,
  Stat,
  Tabs,
  Tag,
  Text,
  TrendChip,
  useTheme,
  useToasts,
  type KanbanColumn
} from '@bolio-ui/core'
import { Briefcase, Home, Settings, Users } from '@bolio-ui/icons'
import { contacts, kpis, stages, type Contact, type Deal } from './data.ts'

const money = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value)

const statusType = {
  Customer: 'success',
  Lead: 'primary',
  Churned: 'default'
} as const

function DealCard({ deal }: { deal: Deal }) {
  const theme = useTheme()
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600 }}>{deal.company}</div>
        <div style={{ fontSize: 13, color: theme.palette.accents_5 }}>
          {money(deal.value)}
        </div>
      </div>
      <Avatar text={deal.owner} scale={0.7} />
    </div>
  )
}

function App() {
  const { setToast } = useToasts()
  const [page, setPage] = useState('Pipeline')
  const [deals, setDeals] = useState(() =>
    Object.fromEntries(stages.flatMap((s) => s.deals.map((d) => [d.id, d])))
  )
  const [columns, setColumns] = useState<KanbanColumn[]>(() =>
    stages.map((stage) => ({
      id: stage.id,
      title: stage.title,
      cards: stage.deals.map((deal) => ({
        id: deal.id,
        content: <DealCard deal={deal} />
      }))
    }))
  )
  const [selected, setSelected] = useState<Array<string | number>>([])

  const total = (column: KanbanColumn) =>
    column.cards.reduce((sum, card) => sum + (deals[card.id]?.value ?? 0), 0)

  const addDeal = () => {
    const deal = {
      id: `d${Date.now()}`,
      company: 'New company',
      value: 5000,
      owner: 'AS'
    }
    setDeals({ ...deals, [deal.id]: deal })
    setColumns(
      columns.map((column, index) =>
        index === 0
          ? {
              ...column,
              cards: [
                { id: deal.id, content: <DealCard deal={deal} /> },
                ...column.cards
              ]
            }
          : column
      )
    )
  }

  return (
    <AppShell>
      <AppShell.Header>
        <Navbar
          brand={
            <>
              <Briefcase width={20} height={20} /> Acme CRM
            </>
          }
          actions={<Avatar text="AS" />}
        >
          <Navbar.Link href="#" active>
            Sales
          </Navbar.Link>
          <Navbar.Link href="#">Reports</Navbar.Link>
        </Navbar>
      </AppShell.Header>

      <AppShell.Navbar>
        <Sidebar collapsible>
          <Sidebar.Section title="Sales">
            {[
              ['Pipeline', <Home key="i" />],
              ['Contacts', <Users key="i" />]
            ].map(([name, icon]) => (
              <Sidebar.Item
                key={name as string}
                icon={icon}
                active={page === name}
                onClick={() => setPage(name as string)}
              >
                {name}
              </Sidebar.Item>
            ))}
          </Sidebar.Section>
          <Sidebar.Section title="Workspace">
            <Sidebar.Item icon={<Settings />}>Settings</Sidebar.Item>
          </Sidebar.Section>
        </Sidebar>
      </AppShell.Navbar>

      <AppShell.Main style={{ padding: 24 }}>
        <Grid.Container gap={2}>
          {kpis.map((kpi) => (
            <Grid key={kpi.label} xs={24} md={8}>
              <Card w="100%">
                <Stat
                  label={kpi.label}
                  value={kpi.value}
                  extra={<TrendChip value={kpi.change} invert={kpi.invert} />}
                />
              </Card>
            </Grid>
          ))}
        </Grid.Container>

        <Tabs value={page} onChange={setPage} mt={1.5}>
          <Tabs.Item label="Pipeline" value="Pipeline">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                margin: '16px 0'
              }}
            >
              <Text p small type="secondary" my={0} style={{ flex: 1 }}>
                {columns
                  .map((c) => `${c.title} ${money(total(c))}`)
                  .join(' · ')}
              </Text>
              <Button auto scale={0.7} type="primary" onClick={addDeal}>
                Add deal
              </Button>
            </div>
            <Kanban
              value={columns}
              onChange={(next) => {
                const won = next.find((c) => c.id === 'won')
                const before = columns.find((c) => c.id === 'won')
                if (won && before && won.cards.length > before.cards.length)
                  setToast({ text: 'Deal won', type: 'success' })
                setColumns(next)
              }}
            />
          </Tabs.Item>
          <Tabs.Item label="Contacts" value="Contacts">
            <DataGrid<Contact>
              mt={1}
              data={contacts}
              rowKey="id"
              selectable
              selectedKeys={selected}
              onSelectionChange={(keys) => setSelected(keys)}
              exportable
              exportName="contacts.csv"
              columns={[
                { prop: 'name', label: 'Name', sortable: true },
                { prop: 'company', label: 'Company', sortable: true },
                { prop: 'email', label: 'Email' },
                {
                  prop: 'status',
                  label: 'Status',
                  render: (value) => (
                    <Tag type={statusType[value as Contact['status']]} light>
                      {value as string}
                    </Tag>
                  )
                },
                { prop: 'lastContact', label: 'Last contact' }
              ]}
            />
            <ActionBar count={selected.length} onClear={() => setSelected([])}>
              <Button
                auto
                scale={0.6}
                onClick={() => {
                  setToast({
                    text: `Email drafted for ${selected.length} contacts`
                  })
                  setSelected([])
                }}
              >
                Send email
              </Button>
            </ActionBar>
          </Tabs.Item>
        </Tabs>
      </AppShell.Main>
    </AppShell>
  )
}

export default App
