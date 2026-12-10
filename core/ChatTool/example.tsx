import ChatTool from '.'

export default function Example() {
  return (
    <ChatTool
      name="get_weather"
      input={{ city: 'Lisbon' }}
      output={{ temperature: 21 }}
      initialOpen
    />
  )
}
