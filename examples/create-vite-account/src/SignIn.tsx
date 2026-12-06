import {
  Button,
  Card,
  Checkbox,
  Input,
  Link,
  Spacer,
  Text,
  hasLength,
  isEmail,
  useForm
} from '@bolio-ui/core'

// Stands in for a request to your server
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function SignIn({ onSignIn }: { onSignIn: (email: string) => void }) {
  const form = useForm({
    initialValues: { email: '', password: '', remember: true },
    validate: {
      email: isEmail('Enter an e-mail such as name@company.com'),
      password: hasLength({ min: 8 }, 'Use at least 8 characters')
    }
  })

  const submit = form.onSubmit(async (values) => {
    await wait(600)
    // The server knows things the form does not, so it can answer on a field
    if (values.password === 'password') {
      form.setFieldError(
        'password',
        'This password is too common. Choose another one.'
      )
      return
    }
    onSignIn(values.email)
  })

  return (
    <Card>
      <Text h3 my={0}>
        Sign in
      </Text>
      <Text p type="secondary" mt={0}>
        Enter your e-mail and password to open your account.
      </Text>
      <form onSubmit={submit}>
        <Input width="100%" label="E-mail" {...form.getInputProps('email')} />
        <Spacer h={1} />
        <Input.Password
          width="100%"
          label="Password"
          {...form.getInputProps('password')}
        />
        <Spacer h={1} />
        <Checkbox {...form.getInputProps('remember', { type: 'checkbox' })}>
          Stay signed in
        </Checkbox>
        <Spacer h={1.5} />
        <Button
          type="success"
          htmlType="submit"
          width="100%"
          loading={form.submitting}
        >
          Sign in
        </Button>
      </form>
      <Spacer h={1} />
      <Text small type="secondary">
        Forgot your password? <Link href="#reset">Reset it</Link>
      </Text>
    </Card>
  )
}

export default SignIn
