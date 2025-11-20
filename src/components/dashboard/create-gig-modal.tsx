'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function CreateGigModal() {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firestore || !user) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'You must be logged in to create a gig.',
        });
        return;
    }
    
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const newGig = {
      title: formData.get('title') as string,
      reward: parseInt(formData.get('reward') as string, 10) || 0,
      instructions: formData.get('instructions') as string,
      status: 'open',
      farmerId: user.uid,
      createdAt: serverTimestamp(),
    };

    if (!newGig.title || newGig.reward <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Input',
        description: 'Please provide a valid title and reward amount.',
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const gigsCollection = collection(firestore, 'gigs');
      await addDocumentNonBlocking(gigsCollection, newGig);

      toast({
        title: 'Gig Created!',
        description: `${newGig.title} has been added to your active gigs.`,
      });
      setOpen(false);
    } catch (error) {
      console.error('Failed to create gig:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Could not create the gig. Please try again.',
      });
    }

    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Gig
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create a New Gig</DialogTitle>
          <DialogDescription>
            Define a new task for yourself. Once created, it will appear in your active gigs.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Check for irrigation leaks"
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reward" className="text-right">
                Reward
              </Label>
              <Input
                id="reward"
                name="reward"
                type="number"
                placeholder="e.g., 50"
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="instructions" className="text-right">
                Instructions
              </Label>
              <Textarea
                id="instructions"
                name="instructions"
                placeholder="Optional: Describe what needs to be done."
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Gig'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
