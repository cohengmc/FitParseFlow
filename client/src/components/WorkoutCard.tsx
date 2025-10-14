import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Dumbbell, Activity } from "lucide-react";
import type { Session } from "@shared/schema";

export interface WorkoutData {
  id: string;
  sessions: Session[];
  createdAt: Date;
  // Input metadata
  input_type?: 'image' | 'audio' | 'text';
  input_image_url?: string;
  input_audio_url?: string;
  input_text?: string;
  // Raw AI response in WORKOUT_SCHEMA format
  raw_ai_response?: any;
}

interface WorkoutCardProps {
  workout: WorkoutData;
  onClick?: () => void;
}

export function WorkoutCard({ workout, onClick }: WorkoutCardProps) {
  const primarySession = workout.sessions[0];
  const totalExercises = workout.sessions.reduce((sum, s) => sum + s.exercises.length, 0);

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
            <span className="text-sm text-muted-foreground">{primarySession.date}</span>
          </div>
          <h3 className="text-lg font-semibold">
            {primarySession.workout_title || primarySession.structure_type || 'Workout'}
          </h3>
        </div>
        <Badge variant="secondary" data-testid={`badge-type-${workout.id}`}>
          <Dumbbell className="h-3 w-3 mr-1" />
          {totalExercises} {totalExercises === 1 ? 'exercise' : 'exercises'}
        </Badge>
      </div>

      <div className="space-y-2">
        {primarySession.structure_type && (
          <Badge variant="outline">{primarySession.structure_type}</Badge>
        )}
        
        {primarySession.exercises.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium">{primarySession.exercises[0].name}</span>
              {primarySession.exercises[0].set_details && primarySession.exercises[0].set_details.length > 0 && (
                <span className="text-sm text-muted-foreground">
                  {primarySession.exercises[0].set_details.length} sets
                </span>
              )}
            </div>
            
            {primarySession.exercises.length > 1 && (
              <p className="text-sm text-muted-foreground">
                +{primarySession.exercises.length - 1} more exercise{primarySession.exercises.length > 1 ? 's' : ''}
              </p>
            )}
          </div>
        )}
      </div>

      {primarySession.body_metrics && (
        <div className="flex items-center gap-4 pt-2 border-t border-border flex-wrap">
          {primarySession.body_metrics.bodyweight && (
            <div className="flex items-center gap-1 text-sm">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">
                {primarySession.body_metrics.bodyweight.value} {primarySession.body_metrics.bodyweight.unit}
              </span>
            </div>
          )}
          {primarySession.body_metrics.heart_rate && (
            <div className="flex items-center gap-1 text-sm">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">
                {primarySession.body_metrics.heart_rate.value} {primarySession.body_metrics.heart_rate.unit}
              </span>
            </div>
          )}
        </div>
      )}

      {primarySession.overall_session_notes && (
        <p className="text-sm text-muted-foreground italic line-clamp-2">
          "{primarySession.overall_session_notes}"
        </p>
      )}

      {workout.sessions.length > 1 && (
        <Badge variant="secondary">
          +{workout.sessions.length - 1} more session{workout.sessions.length > 1 ? 's' : ''}
        </Badge>
      )}
    </Card>
  );
}
