import { useState, useRef, useEffect } from "react";
import { Mic, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>([0, 0, 0, 0, 0]);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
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
      console.error('Error accessing microphone:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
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
    setAudioBlob(null);
    setRecordingTime(0);
  };

  const handleProcess = () => {
    console.log('Processing audio:', audioBlob);
    // TODO: Add actual processing logic
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center gap-6 min-h-64">
        {!audioBlob ? (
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
            <div className="text-center space-y-2">
              <p className="text-lg font-medium">Recording complete</p>
              <p className="text-sm text-muted-foreground font-mono">
                Duration: {formatTime(recordingTime)}
              </p>
            </div>
            
            <audio src={URL.createObjectURL(audioBlob)} controls className="w-full max-w-md" />
            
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
                data-testid="button-process-audio"
              >
                Process Recording
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}