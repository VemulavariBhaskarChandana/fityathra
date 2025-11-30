'use client'

import { useState } from 'react'
import type { Goal, WeightEntry } from '@/lib/types'
import { initialGoals, initialWeightData } from '@/lib/data'

import { DashboardHeader } from '@/components/dashboard/header'
import { SummaryCards } from '@/components/dashboard/summary-cards'
import { DailyGoals } from '@/components/dashboard/daily-goals'
import { WeightTracker } from '@/components/dashboard/weight-tracker'

export default function DashboardPage() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [weightData, setWeightData] = useState<WeightEntry[]>(initialWeightData);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-8">
        <SummaryCards goals={goals} weightData={weightData} />
        <div className="grid gap-8 grid-cols-1 lg:grid-cols-5">
          <div className="lg:col-span-3">
             <DailyGoals goals={goals} setGoals={setGoals} />
          </div>
          <div className="lg:col-span-2">
            <WeightTracker weightData={weightData} setWeightData={setWeightData} />
          </div>
        </div>
      </main>
    </div>
  );
}
