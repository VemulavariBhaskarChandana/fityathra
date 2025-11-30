"use client"

import * as React from "react"
import { format } from "date-fns"
import type { WeightEntry } from "@/lib/types"
import {
  doc,
  addDoc,
  serverTimestamp,
  CollectionReference,
  DocumentData,
  collection,
} from "firebase/firestore";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { DatePicker } from "@/components/ui/date-picker"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { PlusCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { awardAchievement } from "@/lib/award-achievement";
import { useUser, useFirestore, useMemoFirebase } from "@/firebase";

type WeightTrackerProps = {
  weightData: WeightEntry[];
  weightLogsRef: CollectionReference<DocumentData> | null;
};

const chartConfig = {
  weight: {
    label: "Weight (kg)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

const formSchema = z.object({
    weight: z.coerce.number().min(20, "Please enter a realistic weight.").max(300, "Please enter a realistic weight."),
    date: z.date(),
});

export function WeightTracker({ weightData, weightLogsRef }: WeightTrackerProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  
  const achievementsRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/achievements`) : null
  , [firestore, user]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        weight: weightData[weightData.length-1]?.weight || 70,
        date: new Date(),
    }
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!weightLogsRef) return;
    const newEntry = {
        date: values.date,
        weight: values.weight,
        createdAt: serverTimestamp(),
    };
    addDocumentNonBlocking(weightLogsRef, newEntry);
    
    awardAchievement(achievementsRef, 'weight-watcher');

    form.reset({
        weight: values.weight,
        date: new Date(),
    });
    setOpen(false);
    toast({
        title: "Weight Logged!",
        description: `Your weight of ${values.weight}kg has been saved.`
    });
  }
  
  const existingDates = React.useMemo(() => new Set(weightData.map(d => format(d.date, "yyyy-MM-dd"))), [weightData]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Weight Progress</CardTitle>
        <CardDescription>Visualize your journey over time.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 -mx-2">
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                        dataKey="date" 
                        tickFormatter={(tick) => format(tick, "MMM d")}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis 
                        domain={['dataMin - 2', 'dataMax + 2']} 
                        tickFormatter={(tick) => tick.toFixed(0)} 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip 
                        content={<ChartTooltipContent 
                            formatter={(value, name, props) => (
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium">{props.payload.date ? format(props.payload.date, 'PPP') : ''}</span>
                                    <span className="text-sm text-muted-foreground">{value} kg</span>
                                </div>
                            )}
                            label="Weight" 
                        />}
                        cursor={{fill: "hsl(var(--accent))", radius: 4}}
                    />
                    <Area type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#colorWeight)" />
                </AreaChart>
            </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
      <CardFooter>
      <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" variant="default">
              <PlusCircle className="mr-2 h-4 w-4" /> Log Weight
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log Your Weight</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <DatePicker 
                          date={field.value} 
                          setDate={field.onChange} 
                          disabled={(date) => date > new Date() || existingDates.has(format(date, "yyyy-MM-dd"))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Save Entry</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
