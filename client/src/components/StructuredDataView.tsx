import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Save } from "lucide-react";
import type { WorkoutData } from "./WorkoutCard";

interface StructuredDataViewProps {
  workout: WorkoutData;
  onSave?: () => void;
}

export function StructuredDataView({ workout, onSave }: StructuredDataViewProps) {
  const [showJson, setShowJson] = useState(false);

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-xl font-semibold mb-1">{workout.type}</h3>
          <p className="text-sm text-muted-foreground">{workout.date}</p>
        </div>
        <Button onClick={onSave} data-testid="button-save-workout">
          <Save className="h-4 w-4 mr-2" />
          Save Workout
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-3">Exercises</h4>
          <div className="space-y-3">
            {workout.exercises.map((exercise, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 gap-4 p-4 rounded-md bg-muted/30"
                data-testid={`exercise-${idx}`}
              >
                <div className="col-span-2">
                  <p className="font-medium">{exercise.name}</p>
                </div>
                {exercise.sets && exercise.reps && (
                  <>
                    <div>
                      <p className="text-xs text-muted-foreground">Sets × Reps</p>
                      <p className="text-sm font-medium">{exercise.sets} × {exercise.reps}</p>
                    </div>
                    {exercise.weight && (
                      <div>
                        <p className="text-xs text-muted-foreground">Weight</p>
                        <p className="text-sm font-medium">{exercise.weight}</p>
                      </div>
                    )}
                  </>
                )}
                {exercise.duration && (
                  <div>
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="text-sm font-medium">{exercise.duration}</p>
                  </div>
                )}
                {exercise.distance && (
                  <div>
                    <p className="text-xs text-muted-foreground">Distance</p>
                    <p className="text-sm font-medium">{exercise.distance}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {(workout.heartRate || workout.calories) && (
          <div className="flex gap-3 flex-wrap">
            {workout.heartRate && (
              <Badge variant="secondary">
                Avg Heart Rate: {workout.heartRate} bpm
              </Badge>
            )}
            {workout.calories && (
              <Badge variant="secondary">
                Calories: {workout.calories}
              </Badge>
            )}
          </div>
        )}

        {workout.notes && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Notes</h4>
            <p className="text-sm">{workout.notes}</p>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowJson(!showJson)}
          className="w-full justify-between"
          data-testid="button-toggle-json"
        >
          <span className="font-mono text-xs">View JSON</span>
          {showJson ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
        
        {showJson && (
          <pre className="mt-4 p-4 rounded-md bg-muted text-xs font-mono overflow-x-auto">
            {JSON.stringify(workout, null, 2)}
          </pre>
        )}
      </div>
    </Card>
  );
}