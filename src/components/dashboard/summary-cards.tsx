import type { Goal, WeightEntry, User } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Target, Weight, TrendingUp, TrendingDown, CalendarDays, Activity } from "lucide-react";
import { differenceInDays } from 'date-fns';

type SummaryCardsProps = {
  goals: Goal[];
  weightData: WeightEntry[];
  userData: User | null;
};

export function SummaryCards({ goals, weightData, userData }: SummaryCardsProps) {
  const completedGoals = goals.filter((goal) => goal.completed).length;
  const totalGoals = goals.length;

  const latestWeight = weightData.length > 0 ? weightData[weightData.length - 1].weight : 0;
  const firstWeightEntry = weightData.length > 0 ? weightData[0] : null;
  const weightChange = latestWeight && firstWeightEntry ? latestWeight - firstWeightEntry.weight : 0;
  
  const daysActive = firstWeightEntry ? differenceInDays(new Date(), firstWeightEntry.date) + 1 : 0;

  const WeightTrendIcon = weightChange <= 0 ? TrendingDown : TrendingUp;
  const weightTrendColor = weightChange < 0 ? "text-primary" : weightChange > 0 ? "text-destructive" : "text-muted-foreground";

  const calculateBmi = () => {
    if (!userData || !userData.height || !latestWeight) return 0;
    const heightInMeters = userData.height * 0.0254; // convert inches to meters
    return latestWeight / (heightInMeters * heightInMeters);
  };
  
  const bmi = calculateBmi();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Goals Completed</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {completedGoals}/{totalGoals}
          </div>
          <p className="text-xs text-muted-foreground">Today's progress</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Current Weight</CardTitle>
          <Weight className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{latestWeight.toFixed(1)} kg</div>
          <p className="text-xs text-muted-foreground">Your most recent log</p>
        </CardContent>
      </Card>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">BMI</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {bmi > 0 ? bmi.toFixed(1) : 'N/A'}
          </div>
          <p className="text-xs text-muted-foreground">
            {bmi > 0 ? "Body Mass Index" : "Set height in profile"}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Weight Trend</CardTitle>
          <WeightTrendIcon className={`h-4 w-4 ${weightTrendColor}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${weightTrendColor}`}>
            {weightChange.toFixed(1)} kg
          </div>
          <p className="text-xs text-muted-foreground">Change since first entry</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Days Active</CardTitle>
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {daysActive}
          </div>
          <p className="text-xs text-muted-foreground">Days since your first entry</p>
        </CardContent>
      </Card>
    </div>
  );
}
