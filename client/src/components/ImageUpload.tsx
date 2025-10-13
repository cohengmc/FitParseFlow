import { useState, useCallback } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageUploadProps {
  onProcess: (files: File[]) => void;
  isProcessing?: boolean;
}

export function ImageUpload({ onProcess, isProcessing = false }: ImageUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles) return;
    
    const fileArray = Array.from(newFiles).filter(file => 
      file.type.startsWith('image/')
    );
    
    setFiles(prev => [...prev, ...fileArray]);
    
    fileArray.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleProcess = () => {
    onProcess(files);
  };

  return (
    <div className="space-y-6">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-md min-h-64 flex flex-col items-center justify-center gap-4 transition-colors ${
          isDragging ? 'border-primary bg-primary/5' : 'border-border'
        }`}
        data-testid="dropzone-image"
      >
        <ImageIcon className="h-12 w-12 text-muted-foreground" />
        <div className="text-center space-y-2">
          <p className="text-lg font-medium">
            Drag and drop workout images
          </p>
          <p className="text-sm text-muted-foreground">
            Handwritten logs, screenshots, or photos of workout data
          </p>
        </div>
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept="image/*"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
        />
        <label htmlFor="file-upload">
          <Button variant="outline" asChild data-testid="button-browse">
            <span className="cursor-pointer">
              <Upload className="h-4 w-4 mr-2" />
              Browse Files
            </span>
          </Button>
        </label>
      </div>

      {previews.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {previews.map((preview, index) => (
              <div
                key={index}
                className="relative group rounded-md overflow-hidden border border-border"
              >
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-32 object-cover"
                />
                <button
                  onClick={() => removeFile(index)}
                  className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  data-testid={`button-remove-${index}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <Button 
            onClick={handleProcess} 
            className="w-full"
            disabled={isProcessing}
            data-testid="button-process-images"
          >
            {isProcessing ? 'Processing...' : `Process ${files.length} ${files.length === 1 ? 'Image' : 'Images'}`}
          </Button>
        </div>
      )}
    </div>
  );
}
