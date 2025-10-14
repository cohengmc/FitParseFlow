import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const weightSchema = z.object({
  value: z.number(),
  unit: z.string(),
});

export const setSchema = z.object({
  set_number: z.number().optional(),
  reps: z.number().optional(),
  weight: weightSchema.optional(),
  time_in_seconds: z.number().optional(),
  notes: z.string().optional(),
});

export const metricSchema = z.object({
  type: z.string(),
  value: z.union([z.number(), z.string()]),
  unit: z.string(),
});

export const programTemplateInfoSchema = z.object({
  tempo: z.string().optional(),
  rest: z.string().optional(),
  notes: z.string().optional(),
}).optional();

export const exerciseSchema = z.object({
  name: z.string(),
  abbreviation_used: z.string().optional(),
  category: z.string().optional(),
  order_id: z.string().optional(),
  set_details: z.array(setSchema).optional().default([]),
  metrics: z.array(metricSchema).optional().default([]),
  total_performance_notes: z.string().optional(),
  program_template_info: programTemplateInfoSchema,
});

export const bodyMetricsSchema = z.object({
  bodyweight: z.object({
    value: z.number(),
    unit: z.string(),
  }).optional(),
  heart_rate: z.object({
    value: z.number(),
    unit: z.string(),
  }).optional(),
}).optional();

export const sessionSchema = z.object({
  date: z.string(),
  is_reference_program: z.boolean().optional().default(false),
  body_metrics: bodyMetricsSchema,
  workout_title: z.string().optional(),
  structure_type: z.string().optional(),
  exercises: z.array(exerciseSchema),
  overall_session_notes: z.string().optional(),
});

export const fitnessLogSchema = z.array(sessionSchema);

export type Weight = z.infer<typeof weightSchema>;
export type Set = z.infer<typeof setSchema>;
export type Metric = z.infer<typeof metricSchema>;
export type ProgramTemplateInfo = z.infer<typeof programTemplateInfoSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type BodyMetrics = z.infer<typeof bodyMetricsSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type FitnessLog = z.infer<typeof fitnessLogSchema>;

export const workouts = pgTable("workouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessions: jsonb("sessions").notNull().$type<Session[]>(),
  // Input tracking
  input_type: text("input_type"), // 'image', 'audio', or 'text'
  input_image_url: text("input_image_url"), // Object storage path for images
  input_audio_url: text("input_audio_url"), // Object storage path for audio
  input_text: text("input_text"), // Raw text input
  // Raw AI response in WORKOUT_SCHEMA format
  raw_ai_response: jsonb("raw_ai_response"), // Original response from Gemini
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWorkoutSchema = createInsertSchema(workouts).omit({
  id: true,
  createdAt: true,
});

export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type Workout = typeof workouts.$inferSelect;

// Reference: blueprint:javascript_object_storage
export const referenceExamples = pgTable("reference_examples", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Input type: 'text', 'image', or 'audio'
  input_type: text("input_type").notNull(),
  // For text inputs
  raw_text_input: text("raw_text_input"),
  // For image inputs - stored in object storage
  image_url: text("image_url"),
  // For audio inputs - stored in object storage
  audio_url: text("audio_url"),
  // The structured output from AI processing
  structured_json_output: jsonb("structured_json_output").notNull(),
  // Tags for matching similar examples
  tags: text("tags").array().notNull(),
  // Complexity score for sorting
  complexity_score: integer("complexity_score").notNull(),
  // Workout type category
  workout_type: text("workout_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertReferenceExampleSchema = createInsertSchema(referenceExamples).omit({
  id: true,
  createdAt: true,
});

export type InsertReferenceExample = z.infer<typeof insertReferenceExampleSchema>;
export type ReferenceExample = typeof referenceExamples.$inferSelect;
