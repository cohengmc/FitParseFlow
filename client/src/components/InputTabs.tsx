import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Camera, Mic, Type } from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { VoiceRecorder } from "./VoiceRecorder";
import { TextInput } from "./TextInput";

export function InputTabs() {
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
          <ImageUpload />
        </Card>
      </TabsContent>
      <TabsContent value="voice" className="mt-6">
        <Card className="p-6">
          <VoiceRecorder />
        </Card>
      </TabsContent>
      <TabsContent value="text" className="mt-6">
        <Card className="p-6">
          <TextInput />
        </Card>
      </TabsContent>
    </Tabs>
  );
}