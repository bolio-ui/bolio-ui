import Kanban from '.'

export default function Example() {
  return (
    <Kanban
      initialValue={[
        {
          id: 'todo',
          title: 'To do',
          cards: [
            { id: 'a', content: 'Write the release notes' },
            { id: 'b', content: 'Review the open pull requests' }
          ]
        },
        {
          id: 'doing',
          title: 'In progress',
          cards: [{ id: 'c', content: 'Fix the focus ring on Menubar' }]
        },
        { id: 'done', title: 'Done', cards: [] }
      ]}
    />
  )
}
