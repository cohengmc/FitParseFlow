import { ImageUpload } from '../ImageUpload'

export default function ImageUploadExample() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <ImageUpload onProcess={(files) => console.log('Processing:', files)} />
    </div>
  )
}
