import { GoogleGenAI } from "@google/genai";
import { storage } from "./storage";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Unified Workout System Schema
const WORKOUT_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      date: {
        type: "string",
        description: "STRICT FORMAT: YYYY-MM-DD. Convert all date formats to ISO 8601. If no date, use 'XXXX-XX-XX'",
      },
      title: { type: "string", description: "General title for the workout" },
      category: { type: "array", items: { type: "string" }, description: "High-level focus areas" },
      goal_type: { type: "string", description: "Primary metric (For Time, AMRAP, Max Weight, Distance)" },
      primary_focus_tags: {
        type: "array",
        items: { type: "string" },
        description: "High-signal tags for searching (e.g., 'Strength: Back Squat', 'Cardio: Running')",
      },
      complexity_tag: {
        type: "string",
        enum: ["High", "Medium", "Low"],
        description: "High: Multi-segment WODs, complex supersets. Medium: Simple programs, complex singles. Low: Simple cardio, single-exercise",
      },
      bodyweight_kg: {
        type: "object",
        properties: {
          value: { type: "number" },
          unit: { type: "string" },
        },
      },
      abbreviations_glossary: {
        type: "array",
        items: {
          type: "object",
          properties: {
            abbr: { type: "string" },
            meaning: { type: "string" },
          },
        },
      },
      session_notes: { type: "string" },
      ocr_source_clean: { type: "string", description: "Cleaned version of input text" },
      activity_groups: {
        type: "array",
        items: {
          type: "object",
          properties: {
            group_name: { type: "string" },
            group_type: {
              type: "string",
              enum: ["Superset", "Sequential Segment", "Standalone", "Circuit"],
            },
            target_rounds: { type: "number" },
            rest_after_group: { type: "string" },
            activities: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  category: { type: "string" },
                  movement_notes: { type: "string" },
                  equipment_used: { type: "array", items: { type: "string" } },
                  set_structure: {
                    type: "object",
                    properties: {
                      target_sets: {
                        description: "Number if exact, String if range/descriptive",
                      },
                      target_reps: {
                        description: "Number if exact, String if range/descriptive",
                      },
                      target_weight: {
                        type: "object",
                        properties: {
                          value: { type: "number" },
                          unit: { type: "string" },
                        },
                      },
                      target_duration: { type: "string" },
                      tempo_code: { type: "string" },
                      rest_after_set: { type: "string" },
                      set_data_log: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            set_type: {
                              type: "string",
                              enum: ["Warm-up", "Working Set", "Failure", "Deload"],
                            },
                            actual_reps: { type: "number" },
                            actual_weight: {
                              type: "object",
                              properties: {
                                value: { type: "number" },
                                unit: { type: "string" },
                              },
                            },
                            actual_duration: {
                              type: "object",
                              properties: {
                                value: { type: "number" },
                                unit: { type: "string" },
                              },
                            },
                            notes: { type: "string" },
                          },
                        },
                      },
                    },
                  },
                  performance_metrics: {
                    type: "object",
                    properties: {
                      distance: {
                        type: "object",
                        properties: {
                          value: { type: "number" },
                          unit: { type: "string" },
                        },
                      },
                      moving_time: {
                        type: "object",
                        properties: {
                          value: { type: "number" },
                          unit: { type: "string" },
                          display_format: { type: "string" },
                        },
                      },
                      avg_pace: {
                        type: "object",
                        properties: {
                          value: { type: "string" },
                          unit: { type: "string" },
                        },
                      },
                      elevation_gain: {
                        type: "object",
                        properties: {
                          value: { type: "number" },
                          unit: { type: "string" },
                        },
                      },
                      calories_burned: {
                        type: "object",
                        properties: {
                          value: { type: "number" },
                          unit: { type: "string" },
                        },
                      },
                      avg_heart_rate: {
                        type: "object",
                        properties: {
                          value: { type: "number" },
                          unit: { type: "string" },
                        },
                      },
                    },
                  },
                },
                required: ["name"],
              },
            },
          },
        },
      },
    },
    required: ["date", "activity_groups"],
  },
};

const BASE_SYSTEM_PROMPT = `You are an expert data extraction and structured data conversion engine specialized in fitness and workout log processing.

**Your Goal:** Convert the raw user input (text/OCR log) into a **single, valid JSON object or array of objects** that strictly conforms to the provided Unified Workout System Schema.

**Hard Constraint:** **You must adhere to the formatting and data typing rules listed below for high-fidelity database ingestion. DO NOT invent fields outside of the schema.**

## Mandatory Pre-Processing and Top-Level Extraction

Before generating the activity_groups, you must analyze the input text and populate the following top-level fields:

1. **date** - STRICT FORMAT: Convert all date formats to "YYYY-MM-DD" (ISO 8601). If no date is present, use "XXXX-XX-XX".
   Example: "10/25/2014" → "2014-10-25"

2. **primary_focus_tags** - Infer 2-4 high-signal tags for searching (e.g., "Strength: Back Squat", "Cardio: Running", "Gymnastics: Holds").
   Example: ["Conditioning: For Time", "Bodyweight: Gymnastics"]

3. **complexity_tag** - Categorize the complexity as:
   - "High": Multi-segment WODs, complex Supersets, detailed logs
   - "Medium": Simple programs, complex single exercises
   - "Low": Simple cardio, single-exercise logs

4. **abbreviations_glossary** - Identify all key abbreviations used in the input (e.g., HSPU, WOD, KBS) and provide their full meaning.
   Example: [{"abbr": "HSPU", "meaning": "Handstand Push-ups"}]

5. **ocr_source_clean** - Output a cleaned and normalized version of the entire user input text.

6. **session_notes** - Any general notes, program context, or body metrics that don't fit structured fields.

## Core Schema Conversion Rules

### A. The UnitValue Rule (Mandatory Units)
- Any field representing a physical quantity (Weight, Distance, Time, Heart Rate, Elevation, Calories) MUST use the UnitValue object.
- The unit field is MANDATORY.
  Example: 332 lbs → {"value": 332, "unit": "lbs"}
  Example: 1:53:30 time → {"value": 6810, "unit": "seconds", "display_format": "1:53:30"}

### B. Set/Rep Ambiguity Rule (Number vs. String)
- For SetStructure fields (target_sets, target_reps):
  - Use a Number type ONLY if the value is a single, unambiguous integer (e.g., 5, 10, 103).
  - Use a String type if the value is a range (e.g., "2-3") or contains descriptive text (e.g., "8 (per leg)").

### C. Metrics Structure Rule
- If the input is for Cardio/Time/Distance, use the PerformanceMetrics object in the Activity.
- Use the specific fields defined in the schema: elevation_gain, calories_burned, and avg_heart_rate.

### D. Detailed Set Log Rule
- Only use the set_data_log array when the source specifies individual set performance.
- For simple prescriptive workouts (WODs, target reps), only populate target_sets, target_reps, etc.
- Enforce Enum typing for set_type (e.g., "Warm-up", "Working Set", "Failure", "Deload").

## Output Format
Generate only the resulting JSON. Do not include any narrative, explanation, or code fences other than the final JSON block.`;

async function extractTags(text: string): Promise<string[]> {
  const commonTags: string[] = [];
  const lowerText = text.toLowerCase();
  
  // Workout types
  if (lowerText.includes('wod') || lowerText.includes('workout of the day')) commonTags.push('WOD', 'crossfit');
  if (lowerText.includes('squat')) commonTags.push('squat', 'strength');
  if (lowerText.includes('run') || lowerText.includes('running') || lowerText.includes('distance')) commonTags.push('running', 'cardio');
  if (lowerText.includes('treadmill')) commonTags.push('treadmill', 'cardio');
  if (lowerText.includes('hspu') || lowerText.includes('handstand')) commonTags.push('HSPU', 'handstand', 'gymnastics');
  if (lowerText.includes('pull') || lowerText.includes('push')) commonTags.push('bodyweight', 'calisthenics');
  if (lowerText.includes('pike') || lowerText.includes('mobility') || lowerText.includes('flexibility')) commonTags.push('mobility', 'flexibility');
  
  // Structure indicators
  if (lowerText.match(/\d+\s*(rnds?|rounds?)/)) commonTags.push('rounds', 'circuit');
  if (lowerText.includes('for time')) commonTags.push('for time');
  if (lowerText.includes('amrap')) commonTags.push('AMRAP');
  if (lowerText.match(/\d+x\d+/)) commonTags.push('sets and reps', 'structured');
  if (lowerText.includes('tempo')) commonTags.push('tempo', 'program');
  
  // Metrics
  if (lowerText.includes('mi') || lowerText.includes('km') || lowerText.includes('miles')) commonTags.push('distance');
  if (lowerText.includes('bpm') || lowerText.includes('heart rate')) commonTags.push('heart rate', 'metrics');
  if (lowerText.includes('cal') || lowerText.includes('calories')) commonTags.push('calories', 'metrics');
  
  return Array.from(new Set(commonTags));
}

async function buildDynamicPrompt(inputText: string): Promise<string> {
  const tags = await extractTags(inputText);
  const examples = await storage.getReferenceExamplesByTags(tags, 3);
  
  let examplesSection = '';
  if (examples.length > 0) {
    examplesSection = '\n\n## Few-Shot Examples\n\nHere are similar examples to guide your output:\n\n';
    examples.forEach((example, index) => {
      examplesSection += `--- Example ${index + 1}: ---\nINPUT: ${example.raw_ocr_input}\n\nOUTPUT:\n${JSON.stringify(example.structured_json_output, null, 2)}\n\n`;
    });
  }
  
  return BASE_SYSTEM_PROMPT + examplesSection;
}

export async function processWorkoutImage(base64Image: string): Promise<any[]> {
  try {
    const tempPrompt = BASE_SYSTEM_PROMPT;
    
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
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: tempPrompt,
        responseMimeType: "application/json",
        responseSchema: WORKOUT_SCHEMA,
      },
      contents: contents,
    });

    let rawJson = response.text;
    if (!rawJson && response.candidates && response.candidates.length > 0) {
      const content = response.candidates[0].content;
      if (content && content.parts && content.parts.length > 0) {
        rawJson = content.parts[0].text;
      }
    }
    
    if (rawJson) {
      const data = JSON.parse(rawJson);
      return Array.isArray(data) ? data : [data];
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini error:", error);
    throw new Error(`Failed to process workout image: ${error.message || error}`);
  }
}

export async function processWorkoutText(text: string): Promise<any[]> {
  try {
    const dynamicPrompt = await buildDynamicPrompt(text);
    
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: dynamicPrompt,
        responseMimeType: "application/json",
        responseSchema: WORKOUT_SCHEMA,
      },
      contents: text,
    });

    let rawJson = response.text;
    if (!rawJson && response.candidates && response.candidates.length > 0) {
      const content = response.candidates[0].content;
      if (content && content.parts && content.parts.length > 0) {
        rawJson = content.parts[0].text;
      }
    }
    
    if (rawJson) {
      const data = JSON.parse(rawJson);
      return Array.isArray(data) ? data : [data];
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini error:", error);
    throw new Error(`Failed to process workout text: ${error.message || error}`);
  }
}
