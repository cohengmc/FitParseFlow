import { InputTabs } from '../InputTabs'

export default function InputTabsExample() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <InputTabs 
        onProcessImage={(files) => console.log('Process images:', files)}
        onProcessVoice={(text) => console.log('Process voice:', text)}
        onProcessText={(text) => console.log('Process text:', text)}
      />
    </div>
  )
}
