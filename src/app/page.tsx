import JsonLd from 'src/components/JsonLd'
import Home from 'src/templates/Home'

const site = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Bolio UI',
  url: 'https://bolio-ui.com',
  description:
    'Bolio UI is a React component library with hooks, charts and themes. Customizable, documented and ready for Next.js, Vite and Remix.',
  inLanguage: 'en'
}

export default function Page() {
  return (
    <>
      <JsonLd data={site} />
      <Home />
    </>
  )
}
