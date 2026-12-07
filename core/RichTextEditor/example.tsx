import RichTextEditor from '.'

export default function Example() {
  return (
    <RichTextEditor
      label="Release notes"
      placeholder="Write the release notes"
      initialValue="<h2>Version 2.0</h2><p>The editor <b>keeps</b> the styles you pick.</p>"
    />
  )
}
