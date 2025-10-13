import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InputTabs } from "@/components/InputTabs";
import { EmptyState } from "@/components/EmptyState";
import { WorkoutCard, type WorkoutData } from "@/components/WorkoutCard";
import { StructuredDataView } from "@/components/StructuredDataView";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";
import { Activity, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

//todo: remove mock functionality
const mockWorkouts: WorkoutData[] = [
  {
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
  },
  {
    id: '2',
    date: 'Oct 12, 2025',
    type: 'Running',
    exercises: [
      { name: 'Long Run', duration: '45:30', distance: '5.2 mi' }
    ],
    notes: 'Perfect weather for a morning run',
    heartRate: 159,
    calories: 520
  },
  {
    id: '3',
    date: 'Oct 10, 2025',
    type: 'CrossFit',
    exercises: [
      { name: 'ATG + HSPU', sets: 3, reps: 10 },
      { name: 'Wall Sit', duration: '2:00' },
      { name: 'Pull-ups', sets: 5, reps: 10 }
    ],
    heartRate: 168,
    calories: 380
  },
];

export default function Home() {
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  //todo: remove mock functionality - replace with empty array
  const [workouts, setWorkouts] = useState<WorkoutData[]>(mockWorkouts);

  const handleLogWorkout = () => {
    setIsLogDialogOpen(true);
  };

  const handleWorkoutClick = (workout: WorkoutData) => {
    setSelectedWorkout(workout);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-background sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-primary p-2">
              <Activity className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">FitTrack</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <Button onClick={handleLogWorkout} data-testid="button-log-workout">
              <Plus className="h-4 w-4 mr-2" />
              Log Workout
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {workouts.length === 0 ? (
          <EmptyState onLogWorkout={handleLogWorkout} />
        ) : (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Your Workouts</h2>
              <p className="text-muted-foreground">
                {workouts.length} workout{workouts.length !== 1 ? 's' : ''} logged
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workouts.map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  onClick={() => handleWorkoutClick(workout)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Log New Workout</DialogTitle>
          </DialogHeader>
          <InputTabs />
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedWorkout} onOpenChange={() => setSelectedWorkout(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Workout Details</DialogTitle>
          </DialogHeader>
          {selectedWorkout && (
            <StructuredDataView
              workout={selectedWorkout}
              onSave={() => {
                console.log('Saved:', selectedWorkout);
                setSelectedWorkout(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <ProcessingOverlay isVisible={isProcessing} />
    </div>
  );
}