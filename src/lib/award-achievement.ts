'use client'

import { doc, getDoc, setDoc, serverTimestamp, CollectionReference } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { achievementMap } from "./achievements";

export const awardAchievement = async (
    achievementsRef: CollectionReference | null, 
    achievementId: string
) => {
    if (!achievementsRef) return;
  
    const achievement = achievementMap.get(achievementId);
    if (!achievement) {
        console.warn(`Achievement with id "${achievementId}" not found.`);
        return;
    }

    const achievementDocRef = doc(achievementsRef, achievementId);

    try {
        const docSnap = await getDoc(achievementDocRef);
        if (!docSnap.exists()) {
            await setDoc(achievementDocRef, {
                achievedAt: serverTimestamp(),
            });
            toast({
                title: "Achievement Unlocked! \uD83C\uDFC6",
                description: `You've earned the "${achievement.name}" badge.`,
            });
        }
    } catch (error) {
        console.error("Error awarding achievement: ", error);
    }
};
