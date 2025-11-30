import { BookUser, CheckCircle, Goal, Award } from 'lucide-react';
import { type AchievementDefinition } from './types';

export const achievements: AchievementDefinition[] = [
  {
    id: 'goal-setter',
    name: 'Goal Setter',
    description: 'Create your first recurring goal.',
    icon: Goal,
  },
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Complete a goal for the first time.',
    icon: CheckCircle,
  },
  {
    id: 'weight-watcher',
    name: 'Weight Watcher',
    description: 'Log your weight for the first time.',
    icon: BookUser,
  },
  {
    id: 'perfect-day',
    name: 'Perfect Day',
    description: 'Complete all your goals in a single day.',
    icon: Award,
  },
];

export const achievementMap = new Map(achievements.map(a => [a.id, a]));
