import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Dumbbell, Activity, Clock } from "lucide-react";

export interface WorkoutData {
  id: string;
  date: string;
  type: string;
  exercises: Array<{
    name: string;
    sets?: number;
    reps?: number;
    weight?: string;
    duration?: string;
    distance?: string;
  }>;
  notes?: string;
  heartRate?: number;
  calories?: number;
}

interface WorkoutCardProps {
  workout: WorkoutData;
  onClick?: () => void;
}

export function WorkoutCard({ workout, onClick }: WorkoutCardProps) {
  const primaryExercise = workout.exercises[0];
  const hasMultipleExercises = workout.exercises.length > 1;

  return (
    <Card
      className="p-6 space-y-4 cursor-pointer hover-elevate active-elevate-2"
      onClick={onClick}
      data-testid={`card-workout-${workout.id}`}
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{workout.date}</span>
          </div>
          <h3 className="text-lg font-semibold">{workout.type}</h3>
        </div>
        <Badge variant="secondary" data-testid={`badge-type-${workout.id}`}>
          <Dumbbell className="h-3 w-3 mr-1" />
          {workout.exercises.length} {workout.exercises.length === 1 ? 'exercise' : 'exercises'}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-medium">{primaryExercise.name}</span>
          <span className="text-sm text-muted-foreground">
            {primaryExercise.sets && primaryExercise.reps && 
              `${primaryExercise.sets}×${primaryExercise.reps}`}
            {primaryExercise.weight && ` @ ${primaryExercise.weight}`}
            {primaryExercise.duration && primaryExercise.duration}
            {primaryExercise.distance && primaryExercise.distance}
          </span>
        </div>
        
        {hasMultipleExercises && (
          <p className="text-sm text-muted-foreground">
            +{workout.exercises.length - 1} more exercise{workout.exercises.length - 1 > 1 ? 's' : ''}
          </p>
        )}
      </div>

      <div className="flex items-center gap-4 pt-2 border-t border-border">
        {workout.heartRate && (
          <div className="flex items-center gap-1 text-sm">
            <Activity className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">{workout.heartRate} bpm</span>
          </div>
        )}
        {workout.calories && (
          <div className="flex items-center gap-1 text-sm">
            <Clock className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">{workout.calories} cal</span>
          </div>
        )}
      </div>

      {workout.notes && (
        <p className="text-sm text-muted-foreground italic line-clamp-2">
          "{workout.notes}"
        </p>
      )}
    </Card>
  );
}