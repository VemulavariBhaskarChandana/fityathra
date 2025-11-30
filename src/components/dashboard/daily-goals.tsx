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
import { GlassWater, Footprints, Carrot, BrainCircuit, Bed, Target, Dumbbell, Coffee, Utensils } from "lucide-react";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const iconComponents: { [key: string]: React.ElementType } = {
  GlassWater,
  Footprints,
  Carrot,
  BrainCircuit,
  Bed,
  Dumbbell,
  Coffee,
  Utensils,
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
    if (!goalsRef || goal.completed) return;
    const goalDocRef = doc(goalsRef, goal.id);
    
    updateDocumentNonBlocking(goalDocRef, { 
      completed, 
      lastUpdated: Timestamp.now(),
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Today's Goals</CardTitle>
        <CardDescription>Check off your goals for the day. They will reset tomorrow!</CardDescription>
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
            </div>
            <Switch
              checked={goal.completed}
              onCheckedChange={(checked) => handleToggle(goal, checked)}
              disabled={goal.completed}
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
