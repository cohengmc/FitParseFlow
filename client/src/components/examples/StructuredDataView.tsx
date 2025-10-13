import { StructuredDataView } from '../StructuredDataView'

export default function StructuredDataViewExample() {
  const sampleWorkout = {
    id: '1',
    date: 'Oct 13, 2025',
    type: 'Strength Training',
    exercises: [
      { name: 'Back Squat', sets: 5, reps: 5, weight: '225 lbs' },
      { name: 'Bench Press', sets: 3, reps: 8, weight: '185 lbs' },
      { name: 'Deadlift', sets: 3, reps: 5, weight: '315 lbs' }
    ],
    notes: 'Great session, felt strong throughout',
    heartRate: 145,
    calories: 450
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <StructuredDataView 
        workout={sampleWorkout} 
        onSave={() => console.log('Workout saved')} 
      />
    </div>
  )
}