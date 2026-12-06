import ScrollShadow from '.'

export default function Example() {
  return (
    <ScrollShadow h="8em">
      {Array.from({ length: 12 }, (_, index) => (
        <p key={index}>Line {index + 1}</p>
      ))}
    </ScrollShadow>
  )
}
