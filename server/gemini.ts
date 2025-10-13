import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface WorkoutExercise {
  name: string;
  sets?: number;
  reps?: number;
  weight?: string;
  duration?: string;
  distance?: string;
}

interface StructuredWorkout {
  date: string;
  type: string;
  exercises: WorkoutExercise[];
  notes?: string;
  heartRate?: string;
  calories?: string;
}

const WORKOUT_SCHEMA = {
  type: "object",
  properties: {
    date: { type: "string", description: "Date of the workout in format like 'Oct 13, 2025' or 'Today'" },
    type: { type: "string", description: "Type of workout (e.g., Strength Training, Running, CrossFit, Cardio)" },
    exercises: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Exercise name" },
          sets: { type: "number", description: "Number of sets (if applicable)" },
          reps: { type: "number", description: "Number of reps per set (if applicable)" },
          weight: { type: "string", description: "Weight used (if applicable, include units like 'lbs' or 'kg')" },
          duration: { type: "string", description: "Duration (if applicable, like '30:00' or '2:30')" },
          distance: { type: "string", description: "Distance (if applicable, like '5.2 mi' or '10k')" },
        },
        required: ["name"],
      },
    },
    notes: { type: "string", description: "Any additional notes or comments about the workout" },
    heartRate: { type: "string", description: "Average or max heart rate (if mentioned)" },
    calories: { type: "string", description: "Calories burned (if mentioned)" },
  },
  required: ["date", "type", "exercises"],
};

export async function processWorkoutImage(base64Image: string): Promise<StructuredWorkout> {
  try {
    const systemPrompt = `You are a fitness data extraction expert. Analyze workout images (handwritten logs, screenshots, tracking apps, treadmill displays, etc.) and extract structured workout data.

Extract all exercises, sets, reps, weights, durations, distances, heart rate data, and any notes. If the date is visible, include it, otherwise use "Today".

Be thorough and capture all workout information visible in the image.`;

    const contents = [
      {
        inlineData: {
          data: base64Image,
          mimeType: "image/jpeg",
        },
      },
      "Extract all workout data from this image and structure it according to the schema.",
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: WORKOUT_SCHEMA,
      },
      contents: contents,
    });

    console.log("Gemini response object:", JSON.stringify(response, null, 2));
    
    // Extract text from response - it might be a property or in candidates
    let rawJson = response.text;
    if (!rawJson && response.candidates && response.candidates.length > 0) {
      const content = response.candidates[0].content;
      if (content && content.parts && content.parts.length > 0) {
        rawJson = content.parts[0].text;
      }
    }
    
    console.log("Extracted JSON:", rawJson);
    
    if (rawJson) {
      const data: StructuredWorkout = JSON.parse(rawJson);
      return data;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini error:", error);
    throw new Error(`Failed to process workout image: ${error.message || error}`);
  }
}

export async function processWorkoutText(text: string): Promise<StructuredWorkout> {
  try {
    const systemPrompt = `You are a fitness data extraction expert. Convert natural language workout descriptions into structured data.

Users might describe workouts casually like:
- "Ran 5K in 24:30, felt great"
- "Back squat 135x5, 185x5, 225x3, 275x2, 315x1"
- "Chest day: bench press 185x8x3, incline db press 60x10x3"

Extract exercises, sets, reps, weights, durations, distances, and any relevant metrics. If no date is mentioned, use "Today".`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: WORKOUT_SCHEMA,
      },
      contents: text,
    });

    console.log("Gemini response object:", JSON.stringify(response, null, 2));
    
    // Extract text from response - it might be a property or in candidates
    let rawJson = response.text;
    if (!rawJson && response.candidates && response.candidates.length > 0) {
      const content = response.candidates[0].content;
      if (content && content.parts && content.parts.length > 0) {
        rawJson = content.parts[0].text;
      }
    }
    
    console.log("Extracted JSON:", rawJson);
    
    if (rawJson) {
      const data: StructuredWorkout = JSON.parse(rawJson);
      return data;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini error:", error);
    throw new Error(`Failed to process workout text: ${error.message || error}`);
  }
}
