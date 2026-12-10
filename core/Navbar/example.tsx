import Navbar from '.'

export default function Example() {
  return (
    <Navbar brand="Acme" actions={<button type="button">Sign in</button>}>
      <Navbar.Link href="#" active>
        Home
      </Navbar.Link>
      <Navbar.Link href="#">Pricing</Navbar.Link>
    </Navbar>
  )
}
