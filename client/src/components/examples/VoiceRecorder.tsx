import { VoiceRecorder } from '../VoiceRecorder'

export default function VoiceRecorderExample() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <VoiceRecorder onProcess={(text) => console.log('Processing:', text)} />
    </div>
  )
}
