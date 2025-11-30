'use client'

import React from 'react'
import { collection } from "firebase/firestore";
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import ProtectedRoute from '@/components/auth/protected-route'
import { DashboardHeader } from '@/components/dashboard/header'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { achievements, achievementMap } from '@/lib/achievements'
import { type UserAchievement } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Lock } from 'lucide-react';

function AchievementsPageContents() {
  const { user } = useUser()
  const firestore = useFirestore()

  const userAchievementsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/achievements`) : null
  , [firestore, user]);

  const { data: earnedAchievements, isLoading } = useCollection<UserAchievement>(userAchievementsRef);

  const earnedAchievementIds = React.useMemo(() => {
    return new Set(earnedAchievements?.map(a => a.id) || []);
  }, [earnedAchievements]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Your Achievements</CardTitle>
              <CardDescription>
                Celebrate your progress! Here are the badges you've earned so far.
              </CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <p>Loading achievements...</p>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {achievements.map((achievement) => {
                            const isEarned = earnedAchievementIds.has(achievement.id);
                            const Icon = achievement.icon;
                            return (
                                <div
                                key={achievement.id}
                                className={cn(
                                    "flex flex-col items-center justify-center p-4 border rounded-lg text-center transition-all hover:scale-105 hover:shadow-lg",
                                    isEarned ? "bg-accent border-primary/50" : "bg-muted/50 text-muted-foreground"
                                )}
                                >
                                <div className={cn("relative rounded-full p-3 mb-2", isEarned ? 'bg-primary/20' : 'bg-background/50')}>
                                    <Icon className={cn("h-10 w-10", isEarned ? "text-primary" : "text-muted-foreground")} />
                                    {!isEarned && (
                                        <div className="absolute -bottom-1 -right-1 bg-muted rounded-full p-0.5 border">
                                            <Lock className="h-3 w-3" />
                                        </div>
                                    )}
                                </div>
                                <p className="font-semibold text-sm text-foreground">{achievement.name}</p>
                                <p className="text-xs mt-1">{achievement.description}</p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default function AchievementsPage() {
    return (
        <ProtectedRoute>
            <AchievementsPageContents />
        </ProtectedRoute>
    )
}
