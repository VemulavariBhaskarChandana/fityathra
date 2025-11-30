'use client'

import { useState, useEffect } from 'react'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { doc } from 'firebase/firestore'
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase'
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates'
import ProtectedRoute from '@/components/auth/protected-route'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images'
import { cn } from '@/lib/utils'

const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  height: z.coerce.number().min(50, "Please enter a realistic height in cm.").max(250, "Please enter a realistic height in cm."),
  avatarUrl: z.string().url().optional(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

function ProfilePageContents() {
  const { user } = useUser()
  const firestore = useFirestore()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  
  const avatarPlaceholders = PlaceHolderImages.filter(p => p.id.startsWith('avatar-'))

  const userDocRef = useMemoFirebase(() => 
    user ? doc(firestore, 'users', user.uid) : null
  , [firestore, user]);

  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      height: 0,
      avatarUrl: "",
    },
  })

  useEffect(() => {
    if (userData) {
      form.reset({ 
        name: userData.name || '',
        height: userData.height || 0,
        avatarUrl: userData.avatarUrl || '',
      })
    }
  }, [userData, form])

  const onSubmit = (data: ProfileFormValues) => {
    if (!userDocRef) return;
    setIsLoading(true);
    updateDocumentNonBlocking(userDocRef, { 
      name: data.name,
      height: data.height,
      avatarUrl: data.avatarUrl,
    })
    toast({
      title: "Profile updated",
      description: "Your profile has been successfully updated.",
    })
    setIsLoading(false);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Your Profile</CardTitle>
              <CardDescription>Manage your account information and avatar.</CardDescription>
            </CardHeader>
            <CardContent>
              {isUserLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-8 w-1/4" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-8 w-1/4" />
                  <Skeleton className="h-10 w-full" />
                   <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-10 w-24" />
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={userData?.email || ''}
                            disabled
                            className="bg-muted"
                        />
                    </div>
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Your Name" {...field} disabled={isLoading} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="height"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Height (cm)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Your height in centimeters" {...field} disabled={isLoading} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="avatarUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Avatar</FormLabel>
                          <FormControl>
                             <div className="flex flex-wrap gap-4">
                                {avatarPlaceholders.map((avatar: ImagePlaceholder) => (
                                    <button
                                    type="button"
                                    key={avatar.id}
                                    onClick={() => field.onChange(avatar.imageUrl)}
                                    className={cn(
                                        "rounded-full ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                                        field.value === avatar.imageUrl && "ring-2 ring-primary"
                                    )}
                                    >
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={avatar.imageUrl} alt={avatar.description} />
                                        <AvatarFallback>{avatar.id.slice(-1)}</AvatarFallback>
                                    </Avatar>
                                    </button>
                                ))}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}


export default function ProfilePage() {
    return (
        <ProtectedRoute>
            <ProfilePageContents />
        </ProtectedRoute>
    )
}
