import { Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onLogWorkout: () => void;
}

export function EmptyState({ onLogWorkout }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-6">
      <div className="rounded-full bg-muted p-6">
        <Activity className="h-12 w-12 text-muted-foreground" />
      </div>
      
      <div className="space-y-2 max-w-md">
        <h3 className="text-xl font-semibold">No workouts logged yet</h3>
        <p className="text-muted-foreground">
          Start tracking your fitness journey by logging your first workout. Use images, voice, or text to capture your data.
        </p>
      </div>

      <Button onClick={onLogWorkout} size="lg" data-testid="button-log-first-workout">
        Log Your First Workout
      </Button>
    </div>
  );
}