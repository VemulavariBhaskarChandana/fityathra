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

  export interface AchievementDefinition {
    id: string;
    name: string;
    description: string;
    icon: React.ElementType;
  }
  
  export interface UserAchievement {
    id: string; // achievementId
    userId: string;
    achievedAt: Timestamp;
  }
  