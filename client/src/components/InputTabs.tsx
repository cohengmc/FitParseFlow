import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Camera, Mic, Type } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextInput } from "@/components/TextInput";

interface InputTabsProps {
  onProcessImage: (files: File[]) => void;
  onProcessVoice: (text: string) => void;
  onProcessText: (text: string) => void;
  isProcessing?: boolean;
}

export function InputTabs({ onProcessImage, onProcessVoice, onProcessText, isProcessing = false }: InputTabsProps) {
  return (
    <Tabs defaultValue="image" className="w-full">
      <TabsList className="grid w-full grid-cols-3 h-12">
        <TabsTrigger value="image" className="gap-2" data-testid="tab-image">
          <Camera className="h-4 w-4" />
          Image
        </TabsTrigger>
        <TabsTrigger value="voice" className="gap-2" data-testid="tab-voice">
          <Mic className="h-4 w-4" />
          Voice
        </TabsTrigger>
        <TabsTrigger value="text" className="gap-2" data-testid="tab-text">
          <Type className="h-4 w-4" />
          Text
        </TabsTrigger>
      </TabsList>
      <TabsContent value="image" className="mt-6">
        <Card className="p-6">
          <ImageUpload onProcess={onProcessImage} isProcessing={isProcessing} />
        </Card>
      </TabsContent>
      <TabsContent value="voice" className="mt-6">
        <Card className="p-6">
          <VoiceRecorder onProcess={onProcessVoice} isProcessing={isProcessing} />
        </Card>
      </TabsContent>
      <TabsContent value="text" className="mt-6">
        <Card className="p-6">
          <TextInput onProcess={onProcessText} isProcessing={isProcessing} />
        </Card>
      </TabsContent>
    </Tabs>
  );
}
