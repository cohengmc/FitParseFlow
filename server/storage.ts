import { type User, type InsertUser, type Workout, type InsertWorkout, type ReferenceExample, type InsertReferenceExample } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getWorkouts(): Promise<Workout[]>;
  getWorkout(id: string): Promise<Workout | undefined>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  deleteWorkout(id: string): Promise<void>;
  
  getReferenceExamples(): Promise<ReferenceExample[]>;
  getReferenceExamplesByTags(tags: string[], limit?: number): Promise<ReferenceExample[]>;
  createReferenceExample(example: InsertReferenceExample): Promise<ReferenceExample>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private workouts: Map<string, Workout>;
  private referenceExamples: Map<string, ReferenceExample>;

  constructor() {
    this.users = new Map();
    this.workouts = new Map();
    this.referenceExamples = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getWorkouts(): Promise<Workout[]> {
    return Array.from(this.workouts.values()).sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  async getWorkout(id: string): Promise<Workout | undefined> {
    return this.workouts.get(id);
  }

  async createWorkout(insertWorkout: InsertWorkout): Promise<Workout> {
    const id = randomUUID();
    const workout: Workout = { 
      ...insertWorkout, 
      id,
      createdAt: new Date()
    } as Workout;
    this.workouts.set(id, workout);
    return workout;
  }

  async deleteWorkout(id: string): Promise<void> {
    this.workouts.delete(id);
  }

  async getReferenceExamples(): Promise<ReferenceExample[]> {
    return Array.from(this.referenceExamples.values());
  }

  async getReferenceExamplesByTags(tags: string[], limit: number = 3): Promise<ReferenceExample[]> {
    const examples = Array.from(this.referenceExamples.values());
    
    if (tags.length === 0 || examples.length === 0) {
      return [];
    }
    
    const scoredExamples = examples.map(example => {
      const matchCount = example.tags.filter(tag => 
        tags.some(searchTag => 
          tag.toLowerCase().includes(searchTag.toLowerCase()) ||
          searchTag.toLowerCase().includes(tag.toLowerCase())
        )
      ).length;
      
      return { example, score: matchCount };
    });
    
    const MIN_SCORE_THRESHOLD = 1;
    const relevantExamples = scoredExamples.filter(item => item.score >= MIN_SCORE_THRESHOLD);
    
    if (relevantExamples.length === 0) {
      return [];
    }
    
    relevantExamples.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return b.example.complexity_score - a.example.complexity_score;
    });
    
    return relevantExamples.slice(0, limit).map(item => item.example);
  }

  async createReferenceExample(insertExample: InsertReferenceExample): Promise<ReferenceExample> {
    const id = randomUUID();
    const example: ReferenceExample = { 
      ...insertExample, 
      id,
      createdAt: new Date()
    } as ReferenceExample;
    this.referenceExamples.set(id, example);
    return example;
  }
}

export const storage = new MemStorage();
