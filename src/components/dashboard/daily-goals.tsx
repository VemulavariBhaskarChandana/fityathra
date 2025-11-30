"use client";

import * as React from "react";
import {
  doc,
  addDoc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  CollectionReference,
  DocumentData,
} from "firebase/firestore";
import type { Goal } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { PlusCircle, GlassWater, Footprints, Carrot, BrainCircuit, Bed, Target, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";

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

const formSchema = z.object({
  text: z.string().min(3, "Goal must be at least 3 characters long."),
});

export function DailyGoals({ goals, goalsRef }: DailyGoalsProps) {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { text: "" },
  });

  const handleToggle = (id: string, completed: boolean) => {
    if (!goalsRef) return;
    const goalDocRef = doc(goalsRef, id);
    updateDocumentNonBlocking(goalDocRef, { completed });
  };
  
  const handleDelete = (id: string) => {
    if (!goalsRef) return;
    const goalDocRef = doc(goalsRef, id);
    deleteDocumentNonBlocking(goalDocRef);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!goalsRef) return;
    const newGoal = {
      text: values.text,
      completed: false,
      icon: "Default",
      createdAt: serverTimestamp(),
    };
    addDocumentNonBlocking(goalsRef, newGoal);
    form.reset();
    setOpen(false);
    toast({
      title: "Goal added!",
      description: `You're one step closer to your best self.`,
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Today's Goals</CardTitle>
        <CardDescription>Your path to a better you. Complete your goals for the day.</CardDescription>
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
            <Button variant="ghost" size="icon" className="ml-2 h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(goal.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </CardContent>
      <CardFooter>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" variant="outline">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add a New Goal</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="text"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Goal</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Read 10 pages of a book" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Add Goal</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
