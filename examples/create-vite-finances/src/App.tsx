import { useState } from 'react'
import {
  AppShell,
  Avatar,
  BarsList,
  Card,
  EmptyState,
  Grid,
  Input,
  Navbar,
  SegmentedControl,
  Sidebar,
  Stat,
  Table,
  Tag,
  Text,
  TrendChip
} from '@bolio-ui/core'
import { AreaChart, DonutChart } from '@bolio-ui/core/charts'
import { CreditCard, Home, PieChart, Search, Settings } from '@bolio-ui/icons'
import { cashflow, categories, kpis, merchants, transactions } from './data.ts'

const money = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    value
  )

const spent = categories.reduce((sum, item) => sum + item.value, 0)

function App() {
  const [filter, setFilter] = useState<string | number>('all')
  const [search, setSearch] = useState('')

  const rows = transactions.filter(
    (item) =>
      (filter === 'all' ||
        (filter === 'income' ? item.amount > 0 : item.amount < 0)) &&
      item.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AppShell>
      <AppShell.Header>
        <Navbar
          brand={
            <>
              <PieChart width={20} height={20} /> Finances
            </>
          }
          actions={<Avatar text="AS" />}
        />
      </AppShell.Header>

      <AppShell.Navbar>
        <Sidebar collapsible>
          <Sidebar.Section>
            <Sidebar.Item icon={<Home />} active>
              Overview
            </Sidebar.Item>
            <Sidebar.Item icon={<CreditCard />}>Cards</Sidebar.Item>
            <Sidebar.Item icon={<Settings />}>Settings</Sidebar.Item>
          </Sidebar.Section>
        </Sidebar>
      </AppShell.Navbar>

      <AppShell.Main style={{ padding: 24 }}>
        <Grid.Container gap={2}>
          {kpis.map((kpi) => (
            <Grid key={kpi.label} xs={24} sm={12} lg={6}>
              <Card bordered width="100%">
                <Stat
                  label={kpi.label}
                  value={kpi.value}
                  extra={<TrendChip value={kpi.change} invert={kpi.invert} />}
                />
              </Card>
            </Grid>
          ))}

          <Grid xs={24} md={16}>
            <Card bordered width="100%">
              <Text h4 mt={0}>
                Cash flow
              </Text>
              <AreaChart
                aria-label="Income and expenses per month"
                data={cashflow}
                dataKey="month"
                series={[
                  { name: 'income', label: 'Income' },
                  { name: 'expenses', label: 'Expenses' }
                ]}
                withLegend
                height={280}
              />
            </Card>
          </Grid>
          <Grid xs={24} md={8}>
            <Card bordered width="100%">
              <Text h4 mt={0}>
                Spending
              </Text>
              <DonutChart
                aria-label="Spending by category"
                data={categories}
                chartLabel={money(spent)}
                size={200}
                withLegend
              />
            </Card>
          </Grid>

          <Grid xs={24} md={8}>
            <Card bordered width="100%">
              <Text h4 mt={0}>
                Top merchants
              </Text>
              <BarsList
                barsLabel="Merchant"
                valueLabel="Spent"
                data={merchants}
                valueFormatter={money}
              />
            </Card>
          </Grid>
          <Grid xs={24} md={16}>
            <Card bordered width="100%">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 12
                }}
              >
                <Text h4 my={0} style={{ flex: 1 }}>
                  Transactions
                </Text>
                <Input
                  icon={<Search />}
                  placeholder="Search"
                  aria-label="Search transactions"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  clearable
                />
                <SegmentedControl
                  value={filter}
                  onChange={setFilter}
                  aria-label="Type"
                >
                  <SegmentedControl.Item value="all">All</SegmentedControl.Item>
                  <SegmentedControl.Item value="income">
                    Income
                  </SegmentedControl.Item>
                  <SegmentedControl.Item value="expenses">
                    Expenses
                  </SegmentedControl.Item>
                </SegmentedControl>
              </div>
              {rows.length ? (
                <Table data={rows} mt={1}>
                  <Table.Column prop="date" label="Date" />
                  <Table.Column prop="description" label="Description" />
                  <Table.Column
                    prop="category"
                    label="Category"
                    render={(value) => <Tag light>{value as string}</Tag>}
                  />
                  <Table.Column
                    prop="amount"
                    label="Amount"
                    render={(value) => (
                      <Text
                        span
                        type={(value as number) > 0 ? 'success' : undefined}
                      >
                        {money(value as number)}
                      </Text>
                    )}
                  />
                </Table>
              ) : (
                <EmptyState
                  title="No transactions found"
                  description="Clear the search or pick another type to see more."
                />
              )}
            </Card>
          </Grid>
        </Grid.Container>
      </AppShell.Main>
    </AppShell>
  )
}

export default App
