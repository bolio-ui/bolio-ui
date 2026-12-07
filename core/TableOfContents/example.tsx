import TableOfContents from '.'

export default function Example() {
  return (
    <TableOfContents
      headings={[
        { id: 'install', label: 'Install', level: 2 },
        { id: 'usage', label: 'Usage', level: 2 },
        { id: 'props', label: 'Props', level: 3 }
      ]}
    />
  )
}
