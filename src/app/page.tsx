'use client'

import { useMemo } from 'react'
import {
  collection,
  doc,
  query,
  where,
} from 'firebase/firestore'
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase'

import { DashboardHeader } from '@/components/dashboard/header'
import { SummaryCards } from '@/components/dashboard/summary-cards'
import { DailyGoals } from '@/components/dashboard/daily-goals'
import { WeightTracker } from '@/components/dashboard/weight-tracker'
import ProtectedRoute from '@/components/auth/protected-route'

function DashboardContents() {
  const { user } = useUser()
  const firestore = useFirestore()

  const goalsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/goals`) : null
  , [firestore, user]);
  const { data: goals, isLoading: goalsLoading } = useCollection(goalsRef);

  const weightLogsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/weightLogs`) : null
  , [firestore, user]);
  const { data: weightData, isLoading: weightLoading } = useCollection(weightLogsRef);
  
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
