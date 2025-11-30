import type { Goal, WeightEntry } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Target, Weight, TrendingUp, TrendingDown } from "lucide-react";

type SummaryCardsProps = {
  goals: Goal[];
  weightData: WeightEntry[];
};

export function SummaryCards({ goals, weightData }: SummaryCardsProps) {
  const completedGoals = goals.filter((goal) => goal.completed).length;
  const totalGoals = goals.length;

  const latestWeight = weightData.length > 0 ? weightData[weightData.length - 1].weight : 0;
  const firstWeight = weightData.length > 0 ? weightData[0].weight : 0;
  const weightChange = latestWeight - firstWeight;

  const WeightTrendIcon = weightChange <= 0 ? TrendingDown : TrendingUp;
  const weightTrendColor = weightChange <= 0 ? "text-primary" : "text-destructive";

  return (
    <div className="grid gap-4 md:grid-cols-3">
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
    </div>
  );
}
