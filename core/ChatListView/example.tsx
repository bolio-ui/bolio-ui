import ChatListView from '.'

export default function Example() {
  return (
    <ChatListView
      initialValue="1"
      items={[
        { id: '1', title: 'Pricing questions', time: '10:24', group: 'Today' },
        { id: '2', title: 'Late invoices', time: 'Mon', group: 'This week' }
      ]}
    />
  )
}
