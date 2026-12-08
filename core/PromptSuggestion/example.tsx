import PromptSuggestion from '.'

export default function Example() {
  return (
    <PromptSuggestion
      suggestions={[
        'Summarize this page',
        'Write a reply',
        'Find the late invoices'
      ]}
    />
  )
}
