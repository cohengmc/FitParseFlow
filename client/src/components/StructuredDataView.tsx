import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Save, Camera, Mic, Type } from "lucide-react";
import type { WorkoutData } from "./WorkoutCard";
import type { Exercise } from "@shared/schema";

interface StructuredDataViewProps {
  workout: WorkoutData;
  onSave?: () => void;
}

function ExerciseView({ exercise }: { exercise: Exercise }) {
  return (
    <div className="p-4 rounded-md bg-muted/30" data-testid={`exercise-${exercise.name}`}>
      <div className="flex items-start justify-between gap-2 mb-3 flex-wrap">
        <div>
          <p className="font-medium">{exercise.name}</p>
          {exercise.abbreviation_used && exercise.abbreviation_used !== exercise.name && (
            <p className="text-xs text-muted-foreground">({exercise.abbreviation_used})</p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          {exercise.category && (
            <Badge variant="outline" className="text-xs">
              {exercise.category}
            </Badge>
          )}
          {exercise.order_id && (
            <Badge variant="secondary" className="text-xs">
              {exercise.order_id}
            </Badge>
          )}
        </div>
      </div>

      {exercise.set_details && exercise.set_details.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Sets</p>
          <div className="space-y-1">
            {exercise.set_details.map((set, idx) => (
              <div key={idx} className="grid grid-cols-4 gap-2 text-sm">
                <span className="text-muted-foreground">Set {set.set_number || idx + 1}</span>
                {set.reps && <span>{set.reps} reps</span>}
                {set.weight && <span>{set.weight.value} {set.weight.unit}</span>}
                {set.time_in_seconds && <span>{set.time_in_seconds}s</span>}
                {set.notes && <span className="col-span-4 text-xs text-muted-foreground italic">{set.notes}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {exercise.metrics && exercise.metrics.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Metrics</p>
          <div className="grid grid-cols-2 gap-2">
            {exercise.metrics.map((metric, idx) => (
              <div key={idx}>
                <p className="text-xs text-muted-foreground">{metric.type}</p>
                <p className="text-sm font-medium">{metric.value} {metric.unit}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {exercise.total_performance_notes && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground mb-1">Performance Notes</p>
          <p className="text-sm">{exercise.total_performance_notes}</p>
        </div>
      )}

      {exercise.program_template_info && (
        <div className="mt-3 pt-3 border-t border-border space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Template Info</p>
          {exercise.program_template_info.tempo && (
            <p className="text-sm">Tempo: {exercise.program_template_info.tempo}</p>
          )}
          {exercise.program_template_info.rest && (
            <p className="text-sm">Rest: {exercise.program_template_info.rest}</p>
          )}
          {exercise.program_template_info.notes && (
            <p className="text-sm italic">{exercise.program_template_info.notes}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function StructuredDataView({ workout, onSave }: StructuredDataViewProps) {
  const [showJson, setShowJson] = useState(false);

  const getInputIcon = () => {
    switch (workout.input_type) {
      case 'image':
        return <Camera className="h-4 w-4" />;
      case 'audio':
        return <Mic className="h-4 w-4" />;
      case 'text':
        return <Type className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getInputLabel = () => {
    switch (workout.input_type) {
      case 'image':
        return 'Photo Input';
      case 'audio':
        return 'Voice Input';
      case 'text':
        return 'Text Input';
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {workout.input_type && (
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            {getInputIcon()}
            {getInputLabel()}
          </Badge>
        </div>
      )}
      
      {workout.sessions.map((session, sessionIdx) => (
        <Card key={sessionIdx} className="p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h3 className="text-xl font-semibold mb-1">
                {session.workout_title || session.structure_type || 'Workout Session'}
              </h3>
              <p className="text-sm text-muted-foreground">{session.date}</p>
              {session.structure_type && (
                <Badge variant="outline" className="mt-2">
                  {session.structure_type}
                </Badge>
              )}
              {session.is_reference_program && (
                <Badge variant="secondary" className="mt-2 ml-2">
                  Template
                </Badge>
              )}
            </div>
            {sessionIdx === 0 && onSave && (
              <Button onClick={onSave} data-testid="button-save-workout">
                <Save className="h-4 w-4 mr-2" />
                Save Workout
              </Button>
            )}
          </div>

          {session.body_metrics && (
            <div className="flex gap-3 flex-wrap">
              {session.body_metrics.bodyweight && (
                <Badge variant="secondary">
                  Bodyweight: {session.body_metrics.bodyweight.value} {session.body_metrics.bodyweight.unit}
                </Badge>
              )}
              {session.body_metrics.heart_rate && (
                <Badge variant="secondary">
                  Avg Heart Rate: {session.body_metrics.heart_rate.value} {session.body_metrics.heart_rate.unit}
                </Badge>
              )}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">Exercises</h4>
              <div className="space-y-3">
                {session.exercises.map((exercise, idx) => (
                  <ExerciseView key={idx} exercise={exercise} />
                ))}
              </div>
            </div>
          </div>

          {session.overall_session_notes && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Session Notes</h4>
              <p className="text-sm">{session.overall_session_notes}</p>
            </div>
          )}
        </Card>
      ))}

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
            {JSON.stringify(workout.raw_ai_response || workout, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
