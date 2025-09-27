import AudioWaveform from '../AudioWaveform'

export default function AudioWaveformExample() {
  return (
    <div className="space-y-4 w-full max-w-md">
      <AudioWaveform 
        audioName="Voice Sample 1" 
        duration="1:23" 
        size="lg"
      />
      <AudioWaveform 
        audioName="Accent Recording" 
        duration="0:45" 
        size="sm"
      />
    </div>
  )
}