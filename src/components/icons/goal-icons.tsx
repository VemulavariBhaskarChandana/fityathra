import React from 'react';
import { GlassWater, Footprints, Carrot, BrainCircuit, Bed, Target, Dumbbell, Coffee, Utensils } from "lucide-react";

export const iconComponents: { [key: string]: React.ElementType } = {
  GlassWater,
  Footprints,
  Carrot,
  BrainCircuit,
  Bed,
  Dumbbell,
  Coffee,
  Utensils,
  Default: Target,
};

export const iconOptions = [
  { value: 'Default', label: 'Target', icon: Target },
  { value: 'Footprints', label: 'Steps', icon: Footprints },
  { value: 'GlassWater', label: 'Hydration', icon: GlassWater },
  { value: 'Dumbbell', label: 'Gym / Workout', icon: Dumbbell },
  { value: 'Coffee', label: 'Breakfast', icon: Coffee },
  { value: 'Utensils', label: 'Lunch / Dinner', icon: Utensils },
  { value: 'Carrot', label: 'Nutrition', icon: Carrot },
  { value: 'Bed', label: 'Sleep', icon: Bed },
  { value: 'BrainCircuit', label: 'Mindfulness', icon: BrainCircuit },
];

export const GoalIcon = ({ name }: { name: string }) => {
  const Icon = iconComponents[name] || iconComponents.Default;
  return <Icon className="h-6 w-6 text-primary" />;
};
