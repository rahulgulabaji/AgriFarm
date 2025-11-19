'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('@/components/dashboard/map'), { 
    ssr: false 
});

export default function MapPage() {
  return (
    <Card>
        <CardHeader>
        <CardTitle>Verified Actions Map</CardTitle>
        <CardDescription>
            Pins show locations of your completed and verified micro-gigs.
        </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="h-[600px] w-full rounded-md">
                <Map />
            </div>
        </CardContent>
    </Card>
  )
}
