import TokenizationProgress from '../TokenizationProgress'

export default function TokenizationProgressExample() {
  return (
    <TokenizationProgress 
      audioFileName="voice-sample-01.mp3"
      onComplete={() => console.log('Tokenization completed!')}
    />
  )
}