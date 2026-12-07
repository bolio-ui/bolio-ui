import PromptInput from '.'

export default function Example() {
  return <PromptInput onSubmit={(text) => console.log(text)} />
}
