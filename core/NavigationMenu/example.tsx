import NavigationMenu from '.'

export default function Example() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenu.Item label="Products">
        <NavigationMenu.Link
          href="#"
          title="Analytics"
          description="Charts and reports for your team."
        />
        <NavigationMenu.Link
          href="#"
          title="Automations"
          description="Run tasks when something changes."
        />
      </NavigationMenu.Item>
      <NavigationMenu.Item label="Docs" href="#" active />
      <NavigationMenu.Item label="Pricing" href="#" />
    </NavigationMenu>
  )
}
