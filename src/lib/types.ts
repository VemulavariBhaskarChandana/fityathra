import { Timestamp } from "firebase/firestore";

export interface Goal {
    id: string;
    userId: string;
    text: string;
    completed: boolean;
    icon: string;
    lastUpdated: Timestamp;
  }
  
  export interface WeightEntry {
    id: string;
    date: Date;
    weight: number;
    createdAt: Timestamp;
  }

  export interface User {
    id: string;
    email: string;
    name: string;
    registrationDate: Timestamp;
    avatarUrl: string;
    height?: number;
  }
