"use client";

import * as React from "react";
import {
  doc,
  CollectionReference,
  DocumentData,
  Timestamp,
} from "firebase/firestore";
import type { Goal } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { GlassWater, Footprints, Carrot, BrainCircuit, Bed, Target, Flame } from "lucide-react";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { subDays, isSameDay, startOfDay } from 'date-fns';

const iconComponents: { [key: string]: React.ElementType } = {
  GlassWater,
  Footprints,
  Carrot,
  BrainCircuit,
  Bed,
  Default: Target,
};

const GoalIcon = ({ name }: { name: string }) => {
  const Icon = iconComponents[name] || iconComponents.Default;
  return <Icon className="h-6 w-6 text-primary" />;
};

type DailyGoalsProps = {
  goals: Goal[];
  goalsRef: CollectionReference<DocumentData> | null;
};

export function DailyGoals({ goals, goalsRef }: DailyGoalsProps) {
  const handleToggle = (goal: Goal, completed: boolean) => {
    if (!goalsRef) return;
    const goalDocRef = doc(goalsRef, goal.id);
    
    let newStreak = goal.streak || 0;
    const today = startOfDay(new Date());
    const yesterday = startOfDay(subDays(today, 1));

    if (completed) {
      const lastCompletedDate = goal.lastCompleted ? startOfDay(goal.lastCompleted.toDate()) : null;
      if (!lastCompletedDate || !isSameDay(lastCompletedDate, today)) {
        if(lastCompletedDate && isSameDay(lastCompletedDate, yesterday)) {
          newStreak++;
        } else {
          newStreak = 1;
        }
      }
    } else {
       const lastCompletedDate = goal.lastCompleted ? startOfDay(goal.lastCompleted.toDate()) : null;
       if(lastCompletedDate && isSameDay(lastCompletedDate, today)){
          newStreak--;
       }
    }
    
    updateDocumentNonBlocking(goalDocRef, { 
      completed, 
      lastUpdated: Timestamp.now(),
      lastCompleted: completed ? Timestamp.now() : goal.lastCompleted,
      streak: Math.max(0, newStreak),
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Today's Goals</CardTitle>
        <CardDescription>Your daily recurring goals. Keep up the great work!</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className={`flex items-center p-3 rounded-lg transition-all ${goal.completed ? "bg-accent" : "bg-card hover:bg-muted/50"}`}
          >
            <div className="p-2 bg-background rounded-lg mr-4">
              <GoalIcon name={goal.icon} />
            </div>
            <div className="flex-1">
              <p className={`font-medium ${goal.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {goal.text}
              </p>
              {goal.streak > 0 && (
                <div className="flex items-center gap-1 text-sm text-amber-500">
                    <Flame className="h-4 w-4" />
                    <span>{goal.streak} day streak</span>
                </div>
              )}
            </div>
            <Switch
              checked={goal.completed}
              onCheckedChange={(checked) => handleToggle(goal, checked)}
              aria-label={`Mark "${goal.text}" as ${goal.completed ? 'incomplete' : 'complete'}`}
            />
          </div>
        ))}
         {goals.length === 0 && (
          <div className="text-center text-muted-foreground pt-8">
            <p>You haven&apos;t set any recurring goals yet.</p>
            <p className="text-sm">Go to your Goals page to add some!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
