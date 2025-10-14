import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const WORKOUT_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      date: {
        type: "string",
        description: "Date of the session in YYYY-MM-DD format",
      },
      is_reference_program: {
        type: "boolean",
        description: "True if this is a program/WOD template to be saved (no performance logging), false if it is an actual completed performance log",
      },
      body_metrics: {
        type: "object",
        properties: {
          bodyweight: {
            type: "object",
            properties: {
              value: { type: "number" },
              unit: { type: "string" },
            },
          },
          heart_rate: {
            type: "object",
            properties: {
              value: { type: "number" },
              unit: { type: "string" },
            },
          },
        },
      },
      workout_title: {
        type: "string",
        description: "The main title or designation, e.g., 'Pull (2)', 'WOD', 'Long & Windy'",
      },
      structure_type: {
        type: "string",
        description: "Categorization of the workout flow, e.g., 'Structured Sets', 'For Time Circuit', 'AMRAP', 'Distance Run'",
      },
      exercises: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "The full, interpreted name, e.g., 'Handstand Push-Up'",
            },
            abbreviation_used: {
              type: "string",
              description: "The original notation from the source, e.g., 'HSPU', 'KBS'",
            },
            category: {
              type: "string",
              description: "Broad exercise type, e.g., 'Calisthenics', 'Weightlifting', 'Cardio', 'Mobility'",
            },
            order_id: {
              type: "string",
              description: "Identifier for sequenced programs, e.g., 'A1', 'C2'",
            },
            set_details: {
              type: "array",
              description: "Set-by-set breakdown for non-cardio activities",
              items: {
                type: "object",
                properties: {
                  set_number: { type: "number" },
                  reps: { type: "number" },
                  weight: {
                    type: "object",
                    properties: {
                      value: { type: "number" },
                      unit: { type: "string" },
                    },
                  },
                  time_in_seconds: { type: "number" },
                  notes: { type: "string" },
                },
              },
            },
            metrics: {
              type: "array",
              description: "Non-set-based performance data, used primarily for cardio/running or general session totals",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  value: { type: ["number", "string"] },
                  unit: { type: "string" },
                },
                required: ["type", "value", "unit"],
              },
            },
            total_performance_notes: {
              type: "string",
              description: "Summary notes, such as total calculated reps, WOD scores, or specific equipment/skill notes",
            },
            program_template_info: {
              type: "object",
              properties: {
                tempo: { type: "string" },
                rest: { type: "string" },
                notes: { type: "string" },
              },
            },
          },
          required: ["name"],
        },
      },
      overall_session_notes: {
        type: "string",
        description: "General notes, non-exercise tasks, or overall mood/RPE",
      },
    },
    required: ["date", "exercises"],
  },
};

const SYSTEM_PROMPT = `You are a fitness data extraction expert. Your task is to analyze fitness data and convert it into a standardized JSON structure.

**CRITICAL INSTRUCTIONS:**

1. **Data Routing Logic (Follow this hierarchy):**
   - Set/Lifting Data (Sets, Reps, Weight): Route to the **set_details** array
   - Cardio/Run Data (Distance, Pace, Time): Route to the **metrics** array
   - WOD/Circuit Totals (Rounds, Total Reps): Route to **total_performance_notes** and use the structure_type field
   - Template/Program Constraints: Route to **is_reference_program** (true) and **program_template_info**

2. **Multiple Sessions:** If you detect multiple workout dates or distinct sessions, create separate session objects in the array.

3. **Rounds/Circuits:** When you see "5 rounds of 5 pushups and 5 squats":
   - Create an exercise object for pushups with total_performance_notes: "5 Rounds of 5 Reps"
   - Create an exercise object for squats with total_performance_notes: "5 Rounds of 5 Reps"
   - Set structure_type: "For Time Circuit" or "AMRAP" as appropriate

4. **Set-by-Set Details:** For strength training with specific weights/reps per set:
   - Use set_details array with set_number, reps, weight object
   - Example: Back Squat - bar - 1x10, 135 - 1x5, 225 - 1x3
     → Create set_details: [{set_number: 1, reps: 10, weight: {value: 0, unit: "lb"}}, {set_number: 2, reps: 5, weight: {value: 135, unit: "lb"}}, ...]

5. **Cardio Metrics:** For runs/cardio, use metrics array:
   - Distance, Duration, Avg Pace, Elevation Gain, Calories, Avg Heart Rate
   - Each as a separate metric object with type, value, unit

6. **Dates:** Always format dates as YYYY-MM-DD. If no date is mentioned, use today's date.

7. **Abbreviations:** Interpret common fitness abbreviations:
   - HSPU = Handstand Push-Up, KBS = Kettlebell Swing, K2E = Knees to Elbows
   - Store full name in "name" field, abbreviation in "abbreviation_used"

8. **Categories:** Assign appropriate categories: Weightlifting, Calisthenics, Cardio, Mobility, Olympic Lifting, etc.

9. **Structure Types:** 
   - "Structured Sets" for traditional strength training
   - "For Time Circuit" for timed WODs
   - "AMRAP" for as many rounds as possible
   - "Distance Run" for cardio/running
   - "EMOM" for every minute on the minute
   - "Tabata" for interval training`;

export async function processWorkoutImage(base64Image: string): Promise<any[]> {
  try {
    const contents = [
      {
        inlineData: {
          data: base64Image,
          mimeType: "image/jpeg",
        },
      },
      "Extract all workout data from this image and structure it according to the schema. Follow the data routing logic carefully.",
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: WORKOUT_SCHEMA,
      },
      contents: contents,
    });

    console.log("Gemini response object:", JSON.stringify(response, null, 2));
    
    let rawJson = response.text;
    if (!rawJson && response.candidates && response.candidates.length > 0) {
      const content = response.candidates[0].content;
      if (content && content.parts && content.parts.length > 0) {
        rawJson = content.parts[0].text;
      }
    }
    
    console.log("Extracted JSON:", rawJson);
    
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
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: WORKOUT_SCHEMA,
      },
      contents: text,
    });

    console.log("Gemini response object:", JSON.stringify(response, null, 2));
    
    let rawJson = response.text;
    if (!rawJson && response.candidates && response.candidates.length > 0) {
      const content = response.candidates[0].content;
      if (content && content.parts && content.parts.length > 0) {
        rawJson = content.parts[0].text;
      }
    }
    
    console.log("Extracted JSON:", rawJson);
    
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
