import {
  Button,
  Card,
  Divider,
  Input,
  Select,
  Spacer,
  Tabs,
  Text,
  Toggle,
  hasLength,
  isEmail,
  isNotEmpty,
  matchesField,
  useForm,
  useToasts
} from '@bolio-ui/core'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function Profile({ email }: { email: string }) {
  const { setToast } = useToasts()
  const form = useForm({
    initialValues: { name: '', email, language: 'en' },
    validate: {
      name: isNotEmpty('Enter your name'),
      email: isEmail('Enter an e-mail such as name@company.com')
    }
  })

  const save = form.onSubmit(async () => {
    await wait(600)
    // The saved values become the new starting point
    form.resetDirty()
    setToast({ text: 'Profile saved', type: 'success' })
  })

  return (
    <form onSubmit={save}>
      <Input width="100%" label="Name" {...form.getInputProps('name')} />
      <Spacer h={1} />
      <Input width="100%" label="E-mail" {...form.getInputProps('email')} />
      <Spacer h={1} />
      <Text small>Language</Text>
      <Select width="100%" {...form.getInputProps('language')}>
        <Select.Option value="en">English</Select.Option>
        <Select.Option value="pt">Português</Select.Option>
      </Select>
      <Spacer h={1.5} />
      <Button
        type="success"
        htmlType="submit"
        disabled={!form.isDirty()}
        loading={form.submitting}
      >
        Save changes
      </Button>
    </form>
  )
}

function Notifications() {
  const { setToast } = useToasts()
  const options = [
    ['Product updates', 'News about new features, once a month'],
    ['Security alerts', 'A message when someone signs in from a new device'],
    ['Weekly summary', 'What happened in your account in the last 7 days']
  ]

  return (
    <>
      {options.map(([title, description], index) => (
        <div key={title}>
          {index > 0 && <Divider />}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem'
            }}
          >
            <div>
              <Text b my={0}>
                {title}
              </Text>
              <Text small type="secondary" my={0}>
                {description}
              </Text>
            </div>
            <Toggle
              aria-label={title}
              initialChecked={index !== 0}
              onChange={(e) =>
                setToast({
                  text: `${title} ${e.target.checked ? 'on' : 'off'}`
                })
              }
            />
          </div>
        </div>
      ))}
    </>
  )
}

function Password() {
  const { setToast } = useToasts()
  const form = useForm({
    initialValues: { current: '', next: '', confirm: '' },
    validate: {
      current: isNotEmpty('Enter your current password'),
      next: hasLength({ min: 8 }, 'Use at least 8 characters'),
      confirm: matchesField('next', 'The passwords do not match')
    }
  })

  const save = form.onSubmit(async () => {
    await wait(600)
    form.reset()
    setToast({ text: 'Password changed', type: 'success' })
  })

  return (
    <form onSubmit={save}>
      <Input.Password
        width="100%"
        label="Current password"
        {...form.getInputProps('current')}
      />
      <Spacer h={1} />
      <Input.Password
        width="100%"
        label="New password"
        {...form.getInputProps('next')}
      />
      <Spacer h={1} />
      <Input.Password
        width="100%"
        label="Repeat the new password"
        {...form.getInputProps('confirm')}
      />
      <Spacer h={1.5} />
      <Button type="success" htmlType="submit" loading={form.submitting}>
        Change password
      </Button>
    </form>
  )
}

function Settings({
  email,
  onSignOut
}: {
  email: string
  onSignOut: () => void
}) {
  return (
    <Card>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <Text h3 my={0}>
            Settings
          </Text>
          <Text small type="secondary" my={0}>
            {email}
          </Text>
        </div>
        <Button auto scale={0.75} onClick={onSignOut}>
          Sign out
        </Button>
      </div>
      <Tabs initialValue="profile">
        <Tabs.Item label="Profile" value="profile">
          <Profile email={email} />
        </Tabs.Item>
        <Tabs.Item label="Notifications" value="notifications">
          <Notifications />
        </Tabs.Item>
        <Tabs.Item label="Password" value="password">
          <Password />
        </Tabs.Item>
      </Tabs>
    </Card>
  )
}

export default Settings
