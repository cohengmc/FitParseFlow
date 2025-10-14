import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { processWorkoutImage, processWorkoutText } from "./gemini";
import { insertWorkoutSchema } from "@shared/schema";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  const objectStorageService = new ObjectStorageService();
  
  // Get all workouts
  app.get("/api/workouts", async (req, res) => {
    try {
      const workouts = await storage.getWorkouts();
      res.json(workouts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workouts" });
    }
  });

  // Get single workout
  app.get("/api/workouts/:id", async (req, res) => {
    try {
      const workout = await storage.getWorkout(req.params.id);
      if (!workout) {
        return res.status(404).json({ error: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workout" });
    }
  });

  // Create workout manually
  app.post("/api/workouts", async (req, res) => {
    try {
      const validatedData = insertWorkoutSchema.parse(req.body);
      const workout = await storage.createWorkout(validatedData);
      res.status(201).json(workout);
    } catch (error) {
      res.status(400).json({ error: "Invalid workout data" });
    }
  });

  // Delete workout
  app.delete("/api/workouts/:id", async (req, res) => {
    try {
      await storage.deleteWorkout(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete workout" });
    }
  });

  // Process image
  app.post("/api/process-image", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image provided" });
      }

      // For local development, skip object storage if env vars not set
      let inputImageUrl = null;
      try {
        const { uploadUrl, objectPath } = await objectStorageService.getObjectEntityUploadURL('image');
        
        // Upload the file
        await fetch(uploadUrl, {
          method: 'PUT',
          body: new Uint8Array(req.file.buffer),
          headers: {
            'Content-Type': req.file.mimetype,
          },
        });
        
        inputImageUrl = objectPath;
      } catch (storageError: any) {
        console.warn("Object storage not available, skipping file upload:", storageError.message);
        // Continue without object storage for local development
      }

      const base64Image = req.file.buffer.toString("base64");
      const result = await processWorkoutImage(base64Image);
      
      // Return sessions, rawAiResponse, and the stored image path (if available)
      res.json({
        ...result,
        inputImageUrl: inputImageUrl,
      });
    } catch (error: any) {
      console.error("Error processing image:", error);
      res.status(500).json({ error: error.message || "Failed to process image" });
    }
  });

  // Process text
  app.post("/api/process-text", async (req, res) => {
    try {
      const { text } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "No text provided" });
      }

      const result = await processWorkoutText(text);
      
      // Return sessions for frontend to display, rawAiResponse for storage later
      res.json(result);
    } catch (error: any) {
      console.error("Error processing text:", error);
      res.status(500).json({ error: error.message || "Failed to process text" });
    }
  });

  // Get upload URL for file
  app.post("/api/upload-url", async (req, res) => {
    try {
      const { fileType } = req.body;
      
      if (!fileType || !['image', 'audio'].includes(fileType)) {
        return res.status(400).json({ error: "Invalid file type. Must be 'image' or 'audio'" });
      }

      const { uploadUrl, objectPath } = await objectStorageService.getObjectEntityUploadURL(fileType as 'image' | 'audio');
      
      res.json({ 
        method: 'PUT',
        url: uploadUrl,
        objectPath // Return the stable object path to persist in DB
      });
    } catch (error: any) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: error.message || "Failed to get upload URL" });
    }
  });

  // Download file from object storage
  app.get("/objects/*", async (req, res) => {
    try {
      const objectPath = req.path; // e.g., /objects/uploads/image/abc123
      const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
      
      // Allow downloads without ACL metadata (for new uploads)
      // In a production app with auth, check userId permissions here
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error: any) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "Object not found" });
      }
      console.error("Error downloading object:", error);
      res.status(500).json({ error: "Failed to download file" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
