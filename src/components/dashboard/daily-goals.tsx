"use client";

import * as React from "react";
import {
  doc,
  collection,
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
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { GoalIcon } from '@/components/icons/goal-icons'
import { awardAchievement } from "@/lib/award-achievement";
import { useUser, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { isYesterday } from "date-fns";

type DailyGoalsProps = {
  goals: Goal[];
  goalsRef: CollectionReference<DocumentData> | null;
};

export function DailyGoals({ goals, goalsRef }: DailyGoalsProps) {
  const { user } = useUser()
  const firestore = useFirestore()

  const achievementsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/achievements`) : null
  , [firestore, user]);

  const userDocRef = useMemoFirebase(() =>
    user ? doc(firestore, 'users', user.uid) : null
  , [firestore, user]);

  const { data: userData } = useDoc(userDocRef);

  const handleToggle = async (goal: Goal, completed: boolean) => {
    if (!goalsRef || !user || !userDocRef || !userData || goal.completed) return;
    const goalDocRef = doc(goalsRef, goal.id);
    
    updateDocumentNonBlocking(goalDocRef, { 
      completed, 
      lastUpdated: Timestamp.now(),
    });

    if (completed) {
      await awardAchievement(achievementsRef, 'first-steps');
      
      const allCompleted = goals.every(g => g.id === goal.id ? completed : g.completed);
      if (allCompleted) {
        await awardAchievement(achievementsRef, 'perfect-day');

        const lastPerfectDay = userData.lastPerfectDay?.toDate();
        const perfectDayStreak = userData.perfectDayStreak || 0;

        let newStreak = 1;
        if(lastPerfectDay && isYesterday(lastPerfectDay)) {
            newStreak = perfectDayStreak + 1;
        }

        updateDocumentNonBlocking(userDocRef, {
            perfectDayStreak: newStreak,
            lastPerfectDay: Timestamp.now(),
        });
        
        if (newStreak >= 7) {
            await awardAchievement(achievementsRef, 'perfect-week');
        }
      }
    }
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
            className={`flex items-center p-3 rounded-lg transition-all ${goal.completed ? "bg-accent/50" : "bg-card hover:bg-muted/50"}`}
          >
            <div className="p-2 bg-background rounded-lg mr-4">
              <GoalIcon name={goal.icon} />
            </div>
            <div className="flex-1">
              <p className={`font-medium ${goal.completed ? "text-muted-foreground" : "text-foreground"}`}>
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
