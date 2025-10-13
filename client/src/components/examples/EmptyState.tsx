import { EmptyState } from '../EmptyState'

export default function EmptyStateExample() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <EmptyState onLogWorkout={() => console.log('Log workout clicked')} />
    </div>
  )
}