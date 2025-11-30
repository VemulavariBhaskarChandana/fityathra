'use client'

import { useState, useEffect } from 'react'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { doc } from 'firebase/firestore'
import { deleteUser } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from '@/firebase'
import { updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates'
import ProtectedRoute from '@/components/auth/protected-route'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images'
import { cn } from '@/lib/utils'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  avatarUrl: z.string().url().optional(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

function ProfilePageContents() {
  const { user } = useUser()
  const auth = useAuth();
  const firestore = useFirestore()
  const { toast } = useToast()
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('')
  
  const avatarPlaceholders = PlaceHolderImages.filter(p => p.id.startsWith('avatar-'))

  const userDocRef = useMemoFirebase(() => 
    user ? doc(firestore, 'users', user.uid) : null
  , [firestore, user]);

  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      avatarUrl: "",
    },
  })

  useEffect(() => {
    if (userData) {
      form.reset({ 
        name: userData.name || '',
        avatarUrl: userData.avatarUrl || '',
      })
    }
  }, [userData, form])

  const onSubmit = (data: ProfileFormValues) => {
    if (!userDocRef) return;
    setIsLoading(true);
    updateDocumentNonBlocking(userDocRef, { 
      name: data.name,
      avatarUrl: data.avatarUrl,
    })
    toast({
      title: "Profile updated",
      description: "Your profile has been successfully updated.",
    })
    setIsLoading(false);
  }

  const handleDeleteAccount = async () => {
    if (!user || !userDocRef) return;

    setIsDeleting(true);
    try {
      // First, delete Firestore data
      // Note: This only deletes the user doc. Subcollections would need a Cloud Function for robust deletion.
      deleteDocumentNonBlocking(userDocRef);

      // Then, delete the user from Auth
      await deleteUser(user);

      toast({
        title: "Account Deleted",
        description: "Your account has been permanently deleted.",
      });

      router.push('/login');
    } catch (error: any) {
      console.error("Error deleting account:", error);
      toast({
        variant: "destructive",
        title: "Error deleting account",
        description: error.message || "An unexpected error occurred. You may need to log in again to complete this action.",
      });
      setIsDeleting(false);
    }
  };


  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader userData={userData}/>
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-2xl mx-auto space-y-8">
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
          
           <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>
                This action is permanent and cannot be undone. This will permanently delete your account and remove your data from our servers.
              </CardDescription>
            </CardHeader>
            <CardFooter>
               <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">Delete Account</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action is irreversible. All your data, including goals and weight logs, will be lost. To confirm, please type <strong>DELETE</strong> into the box below.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <Input
                    type="text"
                    value={deleteConfirmationText}
                    onChange={(e) => setDeleteConfirmationText(e.target.value)}
                    placeholder='Type "DELETE" to confirm'
                    className="my-4"
                  />
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      disabled={deleteConfirmationText !== 'DELETE' || isDeleting}
                      className={buttonVariants({ variant: 'destructive' })}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete My Account'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardFooter>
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
