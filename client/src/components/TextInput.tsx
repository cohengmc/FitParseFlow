import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface TextInputProps {
  onProcess: (text: string) => void;
  isProcessing?: boolean;
}

export function TextInput({ onProcess, isProcessing = false }: TextInputProps) {
  const [text, setText] = useState("");

  const handleProcess = () => {
    onProcess(text);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="workout-text">Describe your workout</Label>
        <Textarea
          id="workout-text"
          placeholder="Example: Ran 5K in 24:30, felt great. Heart rate averaged 159 bpm.&#10;&#10;Or: Back squat - 135x5, 185x5, 225x3, 275x2, 315x1&#10;Deadlift - 225x5, 315x5, 365x3"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-40 resize-none"
          data-testid="textarea-workout"
        />
        <p className="text-xs text-muted-foreground">
          {text.length} characters
        </p>
      </div>

      <Button
        onClick={handleProcess}
        disabled={!text.trim() || isProcessing}
        className="w-full"
        data-testid="button-process-text"
      >
        {isProcessing ? 'Processing...' : 'Process Workout Description'}
      </Button>
    </div>
  );
}
