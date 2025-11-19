'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, CheckCircle, Leaf, Hand, Calendar, PlusCircle } from "lucide-react";
import SubmitEvidenceModal from "@/components/dashboard/submit-evidence-modal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import ActivityTimeline from "@/components/dashboard/activity-timeline";


export default function DashboardPage() {
  const activeGigs = [
    { id: 'g1', title: 'Drip irrigation check', reward: 20, status: 'open' },
    { id: 'g2', title: 'Pest Scouting', reward: 30, status: 'in-progress' },
    { id: 'g3', title: 'Soil Sample Collection', reward: 25, status: 'open' },
    { id: 'g4', title: 'Weed Removal', reward: 15, status: 'open' },
  ];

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
            <div className="text-2xl font-bold">420</div>
            <p className="text-xs text-muted-foreground">
              +60 pending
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
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              1 completed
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

      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold tracking-tight">Daily Micro-gigs</h2>
             <div className="flex items-center gap-2">
                <SubmitEvidenceModal />
                <Button variant="outline">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Gig
                </Button>
            </div>
          </div>
          <Carousel
            opts={{
              align: "start",
            }}
            className="w-full"
          >
            <CarouselContent>
              {activeGigs.map((gig) => (
                <CarouselItem key={gig.id} className="md:basis-1/2 lg:basis-1/3">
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
                            <Button size="sm">View</Button>
                        </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
        
        <ActivityTimeline />
      </div>
    </>
  )
}
