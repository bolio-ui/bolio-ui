import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Collapse,
  Container,
  List,
  SegmentedControl,
  SimpleGrid,
  Spacer,
  Text,
  useTheme
} from '@bolio-ui/core'
import { Check } from '@bolio-ui/icons'
import { faq, plans } from './data.ts'

type Billing = 'month' | 'year'

function App() {
  const { palette } = useTheme()
  const [billing, setBilling] = useState<Billing>('year')

  return (
    <Container style={{ maxWidth: '64rem', paddingBlock: '4rem' }}>
      <Text h1 style={{ textAlign: 'center' }} my={0}>
        Pick the plan that fits your team
      </Text>
      <Text p type="secondary" style={{ textAlign: 'center' }}>
        Start free with 3 projects. Move to Pro when you need more room.
      </Text>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '0.75rem'
        }}
      >
        <SegmentedControl
          value={billing}
          onChange={(value) => setBilling(value as Billing)}
          aria-label="Billing"
        >
          <SegmentedControl.Item value="month">Monthly</SegmentedControl.Item>
          <SegmentedControl.Item value="year">Yearly</SegmentedControl.Item>
        </SegmentedControl>
        <Badge type="success">2 months free</Badge>
      </div>

      <Spacer h={2} />
      <SimpleGrid minChildWidth={240} gap={1}>
        {plans.map((plan) => (
          <Card
            key={plan.name}
            // the recommended plan stands out with a thicker border
            style={
              plan.recommended
                ? { border: `2px solid ${palette.primary}` }
                : undefined
            }
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <Text h4 my={0}>
                {plan.name}
              </Text>
              {plan.recommended && <Badge type="primary">Recommended</Badge>}
            </div>
            <Text small type="secondary" mt={0.5}>
              {plan.description}
            </Text>
            <Text h2 my={0}>
              ${billing === 'year' ? plan.yearly : plan.monthly}
              <Text span small type="secondary">
                {plan.monthly === 0 ? '' : ' per month'}
              </Text>
            </Text>
            <Text small type="secondary" mt={0.25}>
              {plan.monthly === 0
                ? 'Free forever'
                : billing === 'year'
                  ? `Billed $${plan.yearly * 12} a year`
                  : 'Billed monthly'}
            </Text>
            <Spacer h={1} />
            <Button
              type={plan.recommended ? 'success' : 'default'}
              width="100%"
            >
              {plan.cta}
            </Button>
            <Text small type="secondary" style={{ textAlign: 'center' }} mt={0.5}>
              {plan.note}
            </Text>
            <Spacer h={1} />
            <List icon={<Check width={16} height={16} />} spacing={0.5}>
              {plan.features.map((feature) => (
                <List.Item key={feature}>{feature}</List.Item>
              ))}
            </List>
          </Card>
        ))}
      </SimpleGrid>

      <Spacer h={3} />
      <Text h3>Questions before you start</Text>
      <Collapse.Group>
        {faq.map(([question, answer]) => (
          <Collapse key={question} title={question}>
            <Text>{answer}</Text>
          </Collapse>
        ))}
      </Collapse.Group>
    </Container>
  )
}

export default App
