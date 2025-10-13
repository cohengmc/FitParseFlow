import { WorkoutCard } from '../WorkoutCard'

export default function WorkoutCardExample() {
  const sampleWorkout = {
    id: '1',
    date: 'Oct 13, 2025',
    type: 'Strength Training',
    exercises: [
      { name: 'Back Squat', sets: 5, reps: 5, weight: '225 lbs' },
      { name: 'Bench Press', sets: 3, reps: 8, weight: '185 lbs' }
    ],
    notes: 'Felt strong today, could have gone heavier',
    heartRate: 145,
    calories: 450
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <WorkoutCard workout={sampleWorkout} onClick={() => console.log('Workout clicked')} />
    </div>
  )
}