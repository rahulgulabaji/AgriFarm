'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, CheckCircle, Hand } from "lucide-react";
import { useEffect, useState } from "react";

export default function ActivityTimeline() {
    const recentActivity = [
        { type: 'submission', time: '2025-11-18T09:20:00Z', summary: 'Submitted proof for Drip irrigation check (g1)' },
        { type: 'verification', time: '2025-11-18T08:15:00Z', summary: 'Pest Scouting proof was verified. +30 points!' },
        { type: 'reward', time: '2025-11-18T08:15:00Z', summary: 'You redeemed 100 points for Marketplace item.' },
        { type: 'rejection', time: '2025-11-17T16:40:00Z', summary: 'Soil Sample proof was rejected. Please review.' },
    ];

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'submission': return <Hand className="h-5 w-5 text-blue-500" />;
            case 'verification': return <CheckCircle className="h-5 w-5 text-green-500" />;
            default: return <Coins className="h-5 w-5 text-yellow-500" />;
        }
    }

    const [isClient, setIsClient] = useState(false)

    useEffect(() => {
        setIsClient(true)
    }, [])


    return (
        <Card>
            <CardHeader>
                <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6">
                {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                            {getActivityIcon(activity.type)}
                        </div>
                        <div className="grid gap-1">
                            <p className="text-sm font-medium leading-none">
                                {activity.summary}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {isClient ? new Date(activity.time).toLocaleString() : ''}
                            </p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
