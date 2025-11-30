import Image from 'next/image';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Logo } from "@/components/icons";

export function DashboardHeader() {
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');

  return (
    <header className="flex items-center justify-between p-4 border-b bg-card shadow-sm">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-full">
            <Logo className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground font-headline tracking-tight">
          FitYathra
        </h1>
      </div>
      <Avatar className="h-10 w-10">
        {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt="User avatar" data-ai-hint={userAvatar.imageHint} />}
        <AvatarFallback>FY</AvatarFallback>
      </Avatar>
    </header>
  );
}
