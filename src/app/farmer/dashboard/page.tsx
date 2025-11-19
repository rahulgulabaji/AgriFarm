'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, MapPin, Wind, Tractor, ArrowLeft } from "lucide-react";
import SubmitEvidenceModal from "@/components/dashboard/submit-evidence-modal";
import Link from "next/link";

export default function DashboardPage() {
  const microGigs = [
    { id: 1, title: 'Soil Sample Collection', status: 'Completed', date: '2024-07-28' },
    { id: 2, title: 'Pest Scouting', status: 'In Progress', date: '2024-07-29' },
    { id: 3, title: 'Weed Removal', status: 'Pending', date: '2024-07-30' },
  ];
  
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/">
                    <ArrowLeft className="h-4 w-4" />
                </Link>
            </Button>
            <h2 className="text-3xl font-bold tracking-tight">Farmer Dashboard</h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Points Balance
            </CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,250</div>
            <p className="text-xs text-muted-foreground">
              +100 from last week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Sensor Feed
            </CardTitle>
            <Wind className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Normal</div>
            <p className="text-xs text-muted-foreground">
              Soil moisture: 65%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Micro-gigs
            </CardTitle>
            <Tractor className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">
              2 pending
            </p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Verified Actions
            </CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">34</div>
            <p className="text-xs text-muted-foreground">
              Across 5 fields
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Micro-gigs Timeline</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <div className="space-y-4">
              {microGigs.map((gig) => (
                <div key={gig.id} className="flex items-start">
                  <div className="flex-shrink-0 pt-1">
                    <div className={`w-3 h-3 rounded-full ${
                      gig.status === 'Completed' ? 'bg-green-500' : 
                      gig.status === 'In Progress' ? 'bg-yellow-500' : 'bg-gray-500'
                    }`}></div>
                  </div>
                  <div className="ml-4">
                    <p className="font-semibold">{gig.title}</p>
                    <p className="text-sm text-muted-foreground">{gig.date} - {gig.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Verified Actions Map</CardTitle>
            <CardDescription>
              Pins show locations of your completed and verified micro-gigs.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <div className="h-[300px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Map will be here</p>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="flex justify-end">
        <SubmitEvidenceModal />
      </div>
    </div>
  )
}
