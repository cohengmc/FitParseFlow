import { useState, useRef, useEffect } from "react";
import { Mic, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface VoiceRecorderProps {
  onProcess: (text: string) => void;
  isProcessing?: boolean;
}

export function VoiceRecorder({ onProcess, isProcessing = false }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>([0, 0, 0, 0, 0]);
  
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const animationRef = useRef<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          }
        }
        
        if (finalTranscript) {
          setTranscript(prev => prev + finalTranscript);
        }
      };
      
      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        toast({
          title: "Recording Error",
          description: "Could not access microphone. Please check permissions.",
          variant: "destructive",
        });
        stopRecording();
      };
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [toast]);

  const startRecording = async () => {
    if (!recognitionRef.current) {
      toast({
        title: "Not Supported",
        description: "Speech recognition is not supported in your browser. Try Chrome or Edge.",
        variant: "destructive",
      });
      return;
    }

    try {
      setTranscript("");
      recognitionRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      // Animate audio levels
      const animateLevels = () => {
        setAudioLevels(Array.from({ length: 5 }, () => Math.random() * 100));
        animationRef.current = requestAnimationFrame(animateLevels);
      };
      animateLevels();
    } catch (err) {
      console.error('Error starting recording:', err);
      toast({
        title: "Error",
        description: "Could not start recording",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      setAudioLevels([0, 0, 0, 0, 0]);
    }
  };

  const deleteRecording = () => {
    setTranscript("");
    setRecordingTime(0);
  };

  const handleProcess = () => {
    onProcess(transcript);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center gap-6 min-h-64">
        {!transcript ? (
          <>
            <div className="flex items-end justify-center gap-2 h-24">
              {audioLevels.map((level, i) => (
                <div
                  key={i}
                  className="w-3 bg-primary rounded-full transition-all duration-150"
                  style={{
                    height: isRecording ? `${20 + level * 0.6}%` : '20%',
                  }}
                />
              ))}
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-lg font-medium">
                {isRecording ? 'Recording...' : 'Record your workout'}
              </p>
              <p className="text-sm text-muted-foreground font-mono">
                {formatTime(recordingTime)}
              </p>
            </div>

            <Button
              size="lg"
              variant={isRecording ? "destructive" : "default"}
              className="rounded-full h-20 w-20"
              onClick={isRecording ? stopRecording : startRecording}
              data-testid={isRecording ? "button-stop" : "button-record"}
            >
              {isRecording ? (
                <Square className="h-8 w-8" />
              ) : (
                <Mic className="h-8 w-8" />
              )}
            </Button>
          </>
        ) : (
          <>
            <div className="text-center space-y-2 w-full">
              <p className="text-lg font-medium">Recording complete</p>
              <p className="text-sm text-muted-foreground font-mono">
                Duration: {formatTime(recordingTime)}
              </p>
            </div>
            
            <div className="w-full max-w-md p-4 bg-muted/30 rounded-md">
              <p className="text-sm">{transcript}</p>
            </div>
            
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={deleteRecording}
                data-testid="button-delete-recording"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
              <Button
                onClick={handleProcess}
                disabled={isProcessing}
                data-testid="button-process-audio"
              >
                {isProcessing ? 'Processing...' : 'Process Recording'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
