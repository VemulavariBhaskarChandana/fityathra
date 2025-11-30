'use client'

import React, { useState } from 'react'
import {
  collection,
  doc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates'
import ProtectedRoute from '@/components/auth/protected-route'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast'
import { PlusCircle, Trash2, Target, GlassWater, Footprints, Carrot, BrainCircuit, Bed, Flame } from 'lucide-react'
import { type Goal } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const iconComponents: { [key: string]: React.ElementType } = {
  GlassWater,
  Footprints,
  Carrot,
  BrainCircuit,
  Bed,
  Default: Target,
};

const iconOptions = [
  { value: 'Default', label: 'Target', icon: Target },
  { value: 'Footprints', label: 'Steps', icon: Footprints },
  { value: 'GlassWater', label: 'Hydration', icon: GlassWater },
  { value: 'Carrot', label: 'Nutrition', icon: Carrot },
  { value: 'Bed', label: 'Sleep', icon: Bed },
  { value: 'BrainCircuit', label: 'Mindfulness', icon: BrainCircuit },
]

const GoalIcon = ({ name }: { name: string }) => {
  const Icon = iconComponents[name] || iconComponents.Default;
  return <Icon className="h-6 w-6 text-primary" />;
};


function GoalsPageContents() {
  const { user } = useUser()
  const firestore = useFirestore()
  const { toast } = useToast()
  
  const [newGoalText, setNewGoalText] = useState('')
  const [newGoalIcon, setNewGoalIcon] = useState('Default')
  const [isDialogOpen, setDialogOpen] = useState(false)

  const goalsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/goals`) : null
  , [firestore, user]);
  const { data: goals, isLoading: goalsLoading } = useCollection<Goal>(goalsRef);
  
  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim() || !goalsRef || !user) return;
    
    addDocumentNonBlocking(goalsRef, {
      userId: user.uid,
      text: newGoalText,
      completed: false,
      icon: newGoalIcon,
      lastUpdated: serverTimestamp(),
      streak: 0,
      lastCompleted: null,
    });
    
    toast({
      title: "Goal Added",
      description: `"${newGoalText}" has been added to your recurring goals.`,
    })

    setNewGoalText('')
    setNewGoalIcon('Default')
    setDialogOpen(false)
  }
  
  const handleDeleteGoal = (goalId: string) => {
    if (!goalsRef) return
    const goalDocRef = doc(goalsRef, goalId)
    deleteDocumentNonBlocking(goalDocRef)
    toast({
      title: "Goal Removed",
      variant: "destructive"
    })
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Manage Your Goals</CardTitle>
              <CardDescription>
                These are your recurring daily goals. They will reset every morning, but your streaks will be saved!
              </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                {goalsLoading && <p>Loading goals...</p>}
                {goals && goals.map(goal => (
                    <div key={goal.id} className="flex items-center justify-between p-3 rounded-lg bg-card border">
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-muted rounded-lg">
                                <GoalIcon name={goal.icon} />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-medium">{goal.text}</span>
                                {goal.streak > 0 && (
                                    <div className="flex items-center gap-1 text-sm text-amber-500">
                                        <Flame className="h-4 w-4" />
                                        <span>{goal.streak} day streak</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteGoal(goal.id)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
                {goals?.length === 0 && !goalsLoading && (
                    <p className="text-center text-muted-foreground py-8">You have no recurring goals yet. Add one to get started!</p>
                )}
                </div>
            </CardContent>
            <CardFooter>
                 <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                         <Button className="w-full">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add New Recurring Goal
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add a new recurring goal</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleAddGoal} className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="goal-text">Goal Description</Label>
                                <Input 
                                    id="goal-text"
                                    value={newGoalText}
                                    onChange={(e) => setNewGoalText(e.target.value)}
                                    placeholder="e.g., Drink 8 glasses of water"
                                    required
                                />
                            </div>
                             <div className="grid gap-2">
                                <Label htmlFor="goal-icon">Icon</Label>
                                <Select value={newGoalIcon} onValueChange={setNewGoalIcon}>
                                    <SelectTrigger id="goal-icon">
                                        <SelectValue placeholder="Select an icon" />
                                    </SelectTrigger>
                                    <SelectContent>
                                    {iconOptions.map(option => (
                                        <SelectItem key={option.value} value={option.value}>
                                            <div className="flex items-center gap-2">
                                                <option.icon className="h-4 w-4" />
                                                <span>{option.label}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">Cancel</Button>
                                </DialogClose>
                                <Button type="submit">Add Goal</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default function GoalsPage() {
    return (
        <ProtectedRoute>
            <GoalsPageContents />
        </ProtectedRoute>
    )
}
