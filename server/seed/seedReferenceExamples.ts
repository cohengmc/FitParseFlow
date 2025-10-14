import { storage } from "../storage";
import seedData from "./referenceExamples.json";

// Structured JSON outputs for each example
const structuredOutputs: Record<number, any> = {
  0: {
    // WOD Example

    date: "2019-06-19",
    title: "WOD (Workout of the Day)",
    goal_type: "For Time",
    primary_focus_tags: [
      "Conditioning: For Time",
      "Bodyweight: Gymnastics",
      "Strength-Endurance",
    ],
    complexity_tag: "High",
    session_notes:
      "The descending rounds structure across different exerciseÏ blocks is often a feature of challenging functional fitness workouts.",
    ocr_source_clean:
      "5 rounds of 5 Pull-ups, 10 Push-ups, 15 Squats; 4 rounds of 8 HSPU, 15 KBS; 3 rounds of 15 Box Jumps, 15 K to Elbows; 2 rounds of 20 Thrusters, 30 Sit-ups; 1 round of 50 Burpees. For Time.",
    abbreviations_glossary: [
      { abbr: "WOD", meaning: "Workout of the Day" },
      { abbr: "RNDS", meaning: "Rounds" },
      { abbr: "HSPU", meaning: "Handstand Push-ups" },
      { abbr: "KBS", meaning: "Kettlebell Swings" },
      { abbr: "K to Elbows", meaning: "Knees to Elbows" },
    ],
    activity_groups: [
      {
        group_name: "Segment 1",
        group_type: "Sequential Segment",
        target_rounds: 5,
        activities: [
          { name: "Pull-ups", set_structure: { target_reps: 5 } },
          { name: "Push-ups", set_structure: { target_reps: 10 } },
          { name: "Squats", set_structure: { target_reps: 15 } },
        ],
      },
      {
        group_name: "Segment 2",
        group_type: "Sequential Segment",
        target_rounds: 4,
        activities: [
          { name: "HSPU", set_structure: { target_reps: 8 } },
          { name: "KBS", set_structure: { target_reps: 15 } },
        ],
      },
      {
        group_name: "Segment 3",
        group_type: "Sequential Segment",
        target_rounds: 3,
        activities: [
          { name: "Box Jumps", set_structure: { target_reps: 15 } },
          { name: "K to Elbows", set_structure: { target_reps: 15 } },
        ],
      },
      {
        group_name: "Segment 4",
        group_type: "Sequential Segment",
        target_rounds: 2,
        activities: [
          { name: "Thrusters", set_structure: { target_reps: 20 } },
          { name: "Sit-ups", set_structure: { target_reps: 30 } },
        ],
      },
      {
        group_name: "Segment 5",
        group_type: "Sequential Segment",
        target_rounds: 1,
        activities: [{ name: "Burpees", set_structure: { target_reps: 50 } }],
      },
    ],
  },
  1: {
    // Strength Training Example
    date: "2014-10-25",
    category: ["Strength"],
    primary_focus_tags: ["Strength: Back Squat", "Progression Log"],
    complexity_tag: "Medium",
    bodyweight_kg: { value: 99.34, unit: "kg" },
    ocr_source_clean:
      "Back Squat: 45x10, 135x5, 225x3, 275x2, 315x1 (Warm-up). 332x10x3 (Working Sets).",
    activity_groups: [
      {
        group_type: "Standalone",
        activities: [
          {
            name: "Back Squat",
            category: "Compound Lift",
            set_structure: {
              target_sets: 10,
              target_reps: 3,
              set_data_log: [
                {
                  set_type: "Warm-up",
                  actual_reps: 10,
                  actual_weight: { value: 45, unit: "lbs" },
                },
                {
                  set_type: "Warm-up",
                  actual_reps: 5,
                  actual_weight: { value: 135, unit: "lbs" },
                },
                {
                  set_type: "Working Set",
                  actual_reps: 3,
                  actual_weight: { value: 332, unit: "lbs" },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  2: {
    // Cardio Example
    date: "2019-01-27",
    title: "Long & Windy Run",
    category: ["Cardio", "Running"],
    goal_type: "Distance",
    primary_focus_tags: ["Cardio: Long Run", "Endurance"],
    complexity_tag: "Low",
    ocr_source_clean:
      "Long & Windy Run. 14.0 miles, 1:53:30 moving time (8:06/mi avg pace). 295 ft elevation, 1300 cal burned, 159 bpm avg heart rate.",
    activity_groups: [
      {
        group_type: "Standalone",
        activities: [
          {
            name: "Long & Windy Run",
            category: "Running",
            performance_metrics: {
              distance: { value: 14.0, unit: "mi" },
              moving_time: {
                value: 6810,
                unit: "seconds",
                display_format: "1:53:30",
              },
              avg_pace: { value: "8:06", unit: "/mi" },
              elevation_gain: { value: 295, unit: "ft" },
              calories_burned: { value: 1300, unit: "cal" },
              avg_heart_rate: { value: 159, unit: "bpm" },
            },
          },
        ],
      },
    ],
  },
  3: {
    // Mobility/Program Example
    date: "XXXX-XX-XX",
    title: "Phase Three Session",
    goal_type: "Prescribed Tempo & Rest",
    primary_focus_tags: ["Mobility: Pike", "Flexibility: Active"],
    complexity_tag: "High",
    ocr_source_clean:
      "A: KNEE EXTENSION CALF STRETCH | SINGLE LEG, 2-3 sets, 8 reps (per leg). B: PIKE BLOCK CRUSH STANDING, 2-3 sets, 8 reps. C: PIKE GOOD MORNING LEG ELEVATED, 2-3 sets, 8 reps, 2/3/1/0 tempo.",
    activity_groups: [
      {
        group_name: "A",
        group_type: "Standalone",
        activities: [
          {
            name: "KNEE EXTENSION CALF STRETCH | SINGLE LEG",
            set_structure: {
              target_reps: "8 (per leg)",
              target_sets: "2-3",
            },
          },
        ],
      },
    ],
  },
  4: {
    // Gymnastics Example
    date: "2019-10-07",
    category: ["Gymnastics", "Strength"],
    primary_focus_tags: ["Gymnastics: Hold", "Strength: Muscle Up"],
    complexity_tag: "Medium",
    ocr_source_clean: "Handstand Hold 3 sets (77, 60, 43s). Muscle Up 10x3.",
    activity_groups: [
      {
        group_type: "Standalone",
        activities: [
          {
            name: "Handstand Hold",
            set_structure: {
              target_sets: 3,
              set_data_log: [
                {
                  set_type: "Working Set",
                  actual_duration: { value: 77, unit: "seconds" },
                },
                {
                  set_type: "Working Set",
                  actual_duration: { value: 60, unit: "seconds" },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  5: {
    // Simple Treadmill Example
    date: "2025-10-14",
    category: ["Cardio"],
    goal_type: "Distance",
    primary_focus_tags: ["Cardio: Treadmill"],
    complexity_tag: "Low",
    ocr_source_clean:
      "Treadmill Run/Walk: 0.63 miles, 18:16 time elapsed, 859 calories burned.",
    activity_groups: [
      {
        group_type: "Standalone",
        activities: [
          {
            name: "Treadmill Run/Walk",
            performance_metrics: {
              distance: { value: 0.63, unit: "miles" },
              calories_burned: { value: 859, unit: "cal" },
              moving_time: {
                value: 1096,
                unit: "seconds",
                display_format: "18:16",
              },
            },
          },
        ],
      },
    ],
  },
};

export async function seedReferenceExamples() {
  console.log("Seeding reference examples...");

  for (let i = 0; i < seedData.length; i++) {
    const example = seedData[i];
    const structuredOutput = structuredOutputs[i];

    await storage.createReferenceExample({
      input_type: 'text',  // Migrating from raw_ocr_input to text input type
      raw_text_input: example.raw_ocr_input,
      image_url: undefined,
      audio_url: undefined,
      structured_json_output: structuredOutput,
      tags: example.tags,
      complexity_score: example.complexity_score,
      workout_type: example.workout_type,
    });
  }

  console.log(`Seeded ${seedData.length} reference examples`);
}
