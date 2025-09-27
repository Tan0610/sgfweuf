import LiveMicrophone from '../LiveMicrophone'

export default function LiveMicrophoneExample() {
  return (
    <LiveMicrophone 
      onRecordingComplete={(blob) => {
        console.log('Recording completed:', blob.size + ' bytes')
      }}
    />
  )
}