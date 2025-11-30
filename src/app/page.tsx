'use client'

import { useMemo, useEffect } from 'react'
import {
  collection,
  doc,
  writeBatch,
  Timestamp,
} from 'firebase/firestore'
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase'
import { isSameDay, startOfDay, subDays } from 'date-fns'

import { DashboardHeader } from '@/components/dashboard/header'
import { SummaryCards } from '@/components/dashboard/summary-cards'
import { DailyGoals } from '@/components/dashboard/daily-goals'
import { WeightTracker } from '@/components/dashboard/weight-tracker'
import ProtectedRoute from '@/components/auth/protected-route'
import { type Goal } from '@/lib/types'

function DashboardContents() {
  const { user } = useUser()
  const firestore = useFirestore()

  const goalsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/goals`) : null
  , [firestore, user]);
  const { data: goals, isLoading: goalsLoading } = useCollection<Goal>(goalsRef);

  const weightLogsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/weightLogs`) : null
  , [firestore, user]);
  const { data: weightData, isLoading: weightLoading } = useCollection(weightLogsRef);
  
  // This effect handles resetting the goals daily and updating streaks
  useEffect(() => {
    if (!goals || !user || !firestore) return;

    const batch = writeBatch(firestore);
    const today = startOfDay(new Date());
    const yesterday = startOfDay(subDays(today, 1));
    let hasUpdates = false;

    goals.forEach((goal) => {
      const goalRef = doc(firestore, `users/${user.uid}/goals`, goal.id);
      
      // We only need to process goals that haven't been updated today.
      if (!goal.lastUpdated || !isSameDay(goal.lastUpdated.toDate(), today)) {
        hasUpdates = true;
        
        // If goal was completed, its lastCompleted date would be set.
        const lastCompletedDate = goal.lastCompleted ? startOfDay(goal.lastCompleted.toDate()) : null;

        // Reset streak if the goal wasn't completed yesterday.
        if (!lastCompletedDate || !isSameDay(lastCompletedDate, yesterday)) {
          if (goal.streak > 0) { // Only update if streak is not already 0
             batch.update(goalRef, { streak: 0 });
          }
        }

        // Reset completion status for the new day.
        batch.update(goalRef, { completed: false, lastUpdated: Timestamp.now() });
      }
    });

    if (hasUpdates) {
      batch.commit().catch(console.error);
    }
  }, [goals, user, firestore]);
  
  const sortedWeightData = useMemo(() => {
    if (!weightData) return [];
    // Firestore returns Timestamps, convert to Dates for the chart
    const dataWithDates = weightData.map(d => ({...d, date: d.date.toDate()}));
    return dataWithDates.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [weightData]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-8">
        <SummaryCards goals={goals || []} weightData={sortedWeightData} />
        <div className="grid gap-8 grid-cols-1 lg:grid-cols-5">
          <div className="lg:col-span-3">
             <DailyGoals goals={goals || []} goalsRef={goalsRef} />
          </div>
          <div className="lg:col-span-2">
            <WeightTracker weightData={sortedWeightData} weightLogsRef={weightLogsRef} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContents />
    </ProtectedRoute>
  )
}
