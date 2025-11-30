"use client";

import * as React from "react";
import {
  doc,
  updateDoc,
  CollectionReference,
  DocumentData,
  serverTimestamp,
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
import { GlassWater, Footprints, Carrot, BrainCircuit, Bed, Target } from "lucide-react";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";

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
  const handleToggle = (id: string, completed: boolean) => {
    if (!goalsRef) return;
    const goalDocRef = doc(goalsRef, id);
    updateDocumentNonBlocking(goalDocRef, { completed, lastUpdated: serverTimestamp() });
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
            <p className={`flex-1 font-medium ${goal.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
              {goal.text}
            </p>
            <Switch
              checked={goal.completed}
              onCheckedChange={(checked) => handleToggle(goal.id, checked)}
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
