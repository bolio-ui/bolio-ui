import CompareSlider from '.'

export default function Example() {
  return (
    <CompareSlider
      before={<img src="https://bolio-ui.com/logo-white.jpg" alt="Before" />}
      after={
        <img
          src="https://bolio-ui.com/logo-white.jpg"
          alt="After"
          style={{ filter: 'grayscale(1)' }}
        />
      }
    />
  )
}
