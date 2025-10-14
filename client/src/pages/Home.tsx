import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InputTabs } from "@/components/InputTabs";
import { EmptyState } from "@/components/EmptyState";
import { WorkoutCard, type WorkoutData } from "@/components/WorkoutCard";
import { StructuredDataView } from "@/components/StructuredDataView";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";
import { Activity, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Session } from "@shared/schema";

interface WorkoutMetadata {
  sessions: Session[];
  rawAiResponse: any;
  inputType: 'image' | 'audio' | 'text';
  inputImageUrl?: string;
  inputAudioUrl?: string;
  inputText?: string;
}

export default function Home() {
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [workoutMetadata, setWorkoutMetadata] = useState<WorkoutMetadata | null>(null);
  const { toast } = useToast();

  const { data: workouts = [] } = useQuery<WorkoutData[]>({
    queryKey: ['/api/workouts'],
  });

  const createWorkoutMutation = useMutation({
    mutationFn: async (metadata: WorkoutMetadata) => {
      return fetch('/api/workouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessions: metadata.sessions,
          input_type: metadata.inputType,
          input_image_url: metadata.inputImageUrl,
          input_audio_url: metadata.inputAudioUrl,
          input_text: metadata.inputText,
          raw_ai_response: metadata.rawAiResponse,
        }),
      }).then(res => res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      setWorkoutMetadata(null);
      setIsLogDialogOpen(false);
      toast({
        title: "Success!",
        description: "Workout saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save workout",
        variant: "destructive",
      });
    },
  });

  const handleProcessImage = async (files: File[]) => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('image', files[0]);

      const response = await fetch('/api/process-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process image');
      }

      const data = await response.json();
      const sessions: Session[] = data.sessions || [];
      setWorkoutMetadata({
        sessions,
        rawAiResponse: data.rawAiResponse,
        inputType: 'image',
        inputImageUrl: data.inputImageUrl,
      });
      
      toast({
        title: "Image Processed!",
        description: `Extracted ${sessions.length} session${sessions.length !== 1 ? 's' : ''} from image`,
      });
    } catch (error) {
      console.error('Error processing image:', error);
      toast({
        title: "Processing Error",
        description: "Failed to extract workout data from image",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcessVoice = async (text: string) => {
    if (!text.trim()) return;

    setIsProcessing(true);
    try {
      const response = await fetch('/api/process-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Failed to process voice');
      }

      const data = await response.json();
      const sessions: Session[] = data.sessions || [];
      setWorkoutMetadata({
        sessions,
        rawAiResponse: data.rawAiResponse,
        inputType: 'audio',
        inputText: text, // Store the transcribed text
      });
      
      toast({
        title: "Voice Processed!",
        description: `Extracted ${sessions.length} session${sessions.length !== 1 ? 's' : ''} from voice`,
      });
    } catch (error) {
      console.error('Error processing voice:', error);
      toast({
        title: "Processing Error",
        description: "Failed to extract workout data from voice",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcessText = async (text: string) => {
    if (!text.trim()) return;

    setIsProcessing(true);
    try {
      const response = await fetch('/api/process-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Failed to process text');
      }

      const data = await response.json();
      const sessions: Session[] = data.sessions || [];
      setWorkoutMetadata({
        sessions,
        rawAiResponse: data.rawAiResponse,
        inputType: 'text',
        inputText: text,
      });
      
      toast({
        title: "Text Processed!",
        description: `Structured ${sessions.length} session${sessions.length !== 1 ? 's' : ''}`,
      });
    } catch (error) {
      console.error('Error processing text:', error);
      toast({
        title: "Processing Error",
        description: "Failed to structure workout data",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveWorkout = () => {
    if (workoutMetadata) {
      createWorkoutMutation.mutate(workoutMetadata);
    }
  };

  const handleLogWorkout = () => {
    setWorkoutMetadata(null);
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
            <DialogTitle>
              {workoutMetadata ? 'Review Workout Data' : 'Log New Workout'}
            </DialogTitle>
          </DialogHeader>
          
          {workoutMetadata ? (
            <StructuredDataView
              workout={{
                id: 'preview',
                sessions: workoutMetadata.sessions,
                raw_ai_response: workoutMetadata.rawAiResponse,
                input_type: workoutMetadata.inputType,
                createdAt: new Date(),
              }}
              onSave={handleSaveWorkout}
            />
          ) : (
            <InputTabs
              onProcessImage={handleProcessImage}
              onProcessVoice={handleProcessVoice}
              onProcessText={handleProcessText}
              isProcessing={isProcessing}
            />
          )}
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
            />
          )}
        </DialogContent>
      </Dialog>

      <ProcessingOverlay isVisible={isProcessing} />
    </div>
  );
}
