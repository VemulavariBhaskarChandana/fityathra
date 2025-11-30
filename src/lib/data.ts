import type { Goal, WeightEntry } from './types';

export const initialGoals: Goal[] = [
  { id: '1', text: 'Drink 8 glasses of water', completed: true, icon: 'GlassWater' },
  { id: '2', text: 'Go for a 30-minute walk', completed: false, icon: 'Footprints' },
  { id: '3', text: 'Eat 5 servings of fruits/veggies', completed: false, icon: 'Carrot' },
  { id: '4', text: 'Meditate for 10 minutes', completed: true, icon: 'BrainCircuit' },
  { id: '5', text: 'Get 8 hours of sleep', completed: false, icon: 'Bed' },
];

export const initialWeightData: WeightEntry[] = [
  { date: new Date(new Date().setDate(new Date().getDate() - 35)), weight: 80.5 },
  { date: new Date(new Date().setDate(new Date().getDate() - 28)), weight: 80.1 },
  { date: new Date(new Date().setDate(new Date().getDate() - 21)), weight: 79.8 },
  { date: new Date(new Date().setDate(new Date().getDate() - 14)), weight: 79.5 },
  { date: new Date(new Date().setDate(new Date().getDate() - 7)), weight: 79.2 },
  { date: new Date(), weight: 79.0 },
];
