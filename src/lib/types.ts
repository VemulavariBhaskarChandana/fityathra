import { Timestamp } from "firebase/firestore";

export interface Goal {
    id: string;
    userId: string;
    text: string;
    completed: boolean;
    icon: string;
    lastUpdated: Timestamp;
    streak: number;
    lastCompleted: Timestamp | null;
  }
  
  export interface WeightEntry {
    id: string;
    date: Date;
    weight: number;
    createdAt: Timestamp;
  }
  