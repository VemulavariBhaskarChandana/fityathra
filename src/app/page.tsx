'use client'

import { useMemo, useEffect } from 'react'
import {
  collection,
  doc,
  writeBatch,
} from 'firebase/firestore'
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase'
import { isBefore, startOfDay } from 'date-fns'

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
  
  // This effect handles resetting the goals daily
  useEffect(() => {
    if (!goals || !user || !firestore) return;

    const batch = writeBatch(firestore);
    let hasUpdates = false;
    const today = startOfDay(new Date());

    goals.forEach((goal) => {
      const lastUpdatedDate = startOfDay(goal.lastUpdated.toDate());
      if (isBefore(lastUpdatedDate, today)) {
        const goalRef = doc(firestore, `users/${user.uid}/goals`, goal.id);
        batch.update(goalRef, { completed: false, lastUpdated: new Date() });
        hasUpdates = true;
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

  const dailyGoals = useMemo(() => {
    if (!goals) return [];
    const today = startOfDay(new Date());
    return goals.filter(goal => {
      if (!goal.lastUpdated) return true; // for goals created before this logic
      const lastUpdatedDate = startOfDay(goal.lastUpdated.toDate());
      return !isBefore(lastUpdatedDate, today);
    });
  }, [goals]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-8">
        <SummaryCards goals={dailyGoals || []} weightData={sortedWeightData} />
        <div className="grid gap-8 grid-cols-1 lg:grid-cols-5">
          <div className="lg:col-span-3">
             <DailyGoals goals={dailyGoals || []} goalsRef={goalsRef} />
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
