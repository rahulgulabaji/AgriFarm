'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, CheckCircle, Leaf, Hand, Calendar, PlusCircle, WandSparkles, CloudRain, Trash2, Undo2, RotateCcw } from "lucide-react";
import GigSubmitEvidenceModal from '@/components/dashboard/gig-submit-evidence-modal';
import CreateGigModal from "@/components/dashboard/create-gig-modal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import ActivityTimeline from "@/components/dashboard/activity-timeline";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, doc, writeBatch } from "firebase/firestore";
import type { Gig, Farmer } from "@/lib/types";
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";

const initialSuggestedGigs: SuggestedGig[] = [
    { id: 'sg1', title: 'Apply Fungicide', reason: 'High humidity forecasted tomorrow increases risk of mildew.', icon: CloudRain, reward: 45 },
    { id: 'sg2', title: 'Reinforce Trellis', reason: 'Strong winds expected in 48 hours.', icon: WandSparkles, reward: 25 },
    { id: 'sg3', title: 'Check Soil Moisture', reason: 'Last irrigation was 3 days ago; check before next heat wave.', icon: Leaf, reward: 15 },
]

export default function DashboardPage() {
  const [suggestedGigs, setSuggestedGigs] = useState(() => initialSuggestedGigs);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const activeGigsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'gigs'), where("farmerId", "==", user.uid));
  }, [firestore, user]);

  const { data: activeGigs, isLoading: isLoadingGigs } = useCollection<Gig>(activeGigsQuery);
  
  const farmerRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'farmers', user.uid);
  }, [user, firestore]);
  const { data: farmer } = useDoc<Farmer>(farmerRef);

  const pendingPoints = activeGigs?.filter(g => g.status === 'submitted').reduce((acc, gig) => acc + gig.reward, 0) || 0;
  const submittedGigs = activeGigs?.filter(g => g.status === 'submitted') || [];

  type SuggestedGig = {
      id: string;
      title: string;
      reason: string;
      icon: LucideIcon;
      reward: number;
  }

  const handleAcceptGig = (gig: SuggestedGig) => {
    console.log("Accepted gig:", gig);
  };

  const handleDeleteGig = (gigId: string) => {
    if (!firestore) return;
    const gigRef = doc(firestore, 'gigs', gigId);
    deleteDocumentNonBlocking(gigRef);
    toast({
        title: "Gig Deleted",
        description: "The gig has been removed from your active list.",
    })
  }

  const handleRevokeGig = (gigId: string) => {
    if (!firestore) return;
    const gigRef = doc(firestore, 'gigs', gigId);
    updateDocumentNonBlocking(gigRef, { status: 'open' });
    toast({
        title: "Submission Revoked",
        description: "The gig is now back in your 'open' list.",
    })
  }
  
  const handleRevokeAll = async () => {
    if (!firestore || submittedGigs.length === 0) {
      toast({
        variant: "destructive",
        title: "No Submitted Gigs",
        description: "There are no submissions to revoke.",
      });
      return;
    }
    
    try {
      const batch = writeBatch(firestore);
      submittedGigs.forEach(gig => {
        const gigRef = doc(firestore, 'gigs', gig.id);
        batch.update(gigRef, { status: 'open' });
      });

      await batch.commit();

      toast({
        title: "All Submissions Revoked",
        description: `${submittedGigs.length} gigs have been moved back to 'open' status.`,
      });

    } catch (error) {
       console.error("Failed to revoke all submissions:", error);
       toast({
        variant: "destructive",
        title: "Error",
        description: "Could not revoke submissions. Please try again.",
      });
    }

  };

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Points Balance
            </CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{farmer?.walletBalance || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{pendingPoints} pending
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Micro-gigs Today
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeGigs?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {activeGigs?.filter(g => g.status === 'verified').length} completed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Water Saved
            </CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,400 L</div>
            <p className="text-xs text-muted-foreground">
              this month
            </p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Verified Streak
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7 Days</div>
            <p className="text-xs text-muted-foreground">
              Keep it up!
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8 mt-8 md:grid-cols-5">
        <div className="md:col-span-3">
             <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold tracking-tight">Today's Active Gigs</h2>
                <div className="flex items-center gap-2">
                    <Button variant="destructive" onClick={handleRevokeAll} disabled={submittedGigs.length === 0}>
                        <RotateCcw className="mr-2 h-4 w-4"/>
                        Revoke All
                    </Button>
                    <CreateGigModal />
                </div>
            </div>
            <Carousel
                opts={{
                align: "start",
                }}
                className="w-full"
            >
                <CarouselContent>
                {isLoadingGigs && Array.from({length: 3}).map((_, i) => (
                    <CarouselItem key={i} className="md:basis-1/2">
                       <Card>
                         <CardHeader><div className="h-6 bg-muted rounded w-2/3"></div></CardHeader>
                         <CardContent><div className="h-10 bg-muted rounded w-1/2"></div></CardContent>
                       </Card>
                    </CarouselItem>
                ))}
                {activeGigs?.map((gig) => (
                    <CarouselItem key={gig.id} className="md:basis-1/2">
                    <div className="p-1">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">{gig.title}</CardTitle>
                                <CardDescription>Status: {gig.status}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-lg font-bold text-yellow-500">
                                    <Coins className="h-5 w-5" />
                                    {gig.reward}
                                </div>
                                <div className="flex items-center gap-2">
                                    {gig.status === 'submitted' ? (
                                        <Button size="sm" variant="outline" onClick={() => handleRevokeGig(gig.id)}>
                                            <Undo2 className="h-4 w-4 mr-2" />
                                            Revoke
                                        </Button>
                                    ) : (
                                        <GigSubmitEvidenceModal gig={gig}>
                                            <Button size="sm" disabled={gig.status !== 'open'}>Submit</Button>
                                        </GigSubmitEvidenceModal>
                                    )}
                                    <Button size="sm" variant="destructive" onClick={() => handleDeleteGig(gig.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    </CarouselItem>
                ))}
                </CarouselContent>
                <CarouselPrevious className="absolute -left-4 top-1/2 -translate-y-1/2" />
                <CarouselNext className="absolute -right-4 top-1/2 -translate-y-1/2" />
          </Carousel>
            <Card className="mt-8">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <WandSparkles className="text-primary"/>
                        <CardTitle>Tomorrow's AI-Powered Gig Suggestions</CardTitle>
                    </div>
                    <CardDescription>Based on weather forecasts, crop stage, and soil data.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {suggestedGigs.map(gig => (
                        <div key={gig.id} className="flex items-start justify-between gap-4 p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-start gap-4">
                                <div className="bg-background p-2 rounded-md">
                                    <gig.icon className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="font-semibold">{gig.title}</p>
                                    <p className="text-sm text-muted-foreground">{gig.reason}</p>
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <div className="font-bold text-lg text-primary">{gig.reward} pts</div>
                                <Button size="sm" variant="outline" onClick={() => handleAcceptGig(gig)}>Accept</Button>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
        
        <div className="md:col-span-2">
            <ActivityTimeline />
        </div>
      </div>
    </>
  )
}
