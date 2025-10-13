import { Loader2 } from "lucide-react";

interface ProcessingOverlayProps {
  isVisible: boolean;
}

export function ProcessingOverlay({ isVisible }: ProcessingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-card border border-card-border rounded-md p-8 max-w-md mx-4 space-y-6">
        <div className="flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
        
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Processing with AI...</h3>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>Analyzing input</p>
            <p>Extracting data</p>
            <p>Structuring workout</p>
          </div>
        </div>
      </div>
    </div>
  );
}