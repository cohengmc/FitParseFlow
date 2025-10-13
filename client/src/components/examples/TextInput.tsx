import { TextInput } from '../TextInput'

export default function TextInputExample() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <TextInput onProcess={(text) => console.log('Processing:', text)} />
    </div>
  )
}
