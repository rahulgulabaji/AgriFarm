'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Clock } from "lucide-react";

export default function SubmissionsPage() {
    const submissions = [
        { id:"s123", gig_id:"g1", status:"verified", confidence_score:0.95, date: '2025-11-18' },
        { id:"s124", gig_id:"g2", status:"rejected", confidence_score:0.42, reason: 'Image blurry', date: '2025-11-17' },
        { id:"s125", gig_id:"g3", status:"pending", confidence_score:0, date: '2025-11-19' },
    ];

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'verified':
                return <Badge className="bg-green-500/20 text-green-700 hover:bg-green-500/30"><CheckCircle className="mr-1 h-3 w-3"/>Verified</Badge>;
            case 'rejected':
                return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3"/>Rejected</Badge>;
            case 'pending':
                return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3"/>Pending</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    }

  return (
    <div>
        <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">My Submissions</h1>
        </div>
        <Tabs defaultValue="all">
            <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="verified">Verified</TabsTrigger>
                <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            <TabsContent value="all">
                <div className="grid gap-4 mt-4">
                    {submissions.map(sub => (
                        <Card key={sub.id}>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Submission for Gig: {sub.gig_id}</CardTitle>
                                    {getStatusBadge(sub.status)}
                                </div>
                                <CardDescription>Submitted on: {sub.date}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {sub.status === 'rejected' && <p className="text-destructive text-sm mb-4">Reason: {sub.reason}</p>}
                                <Button>View Details</Button>
                                {sub.status === 'rejected' && <Button variant="outline" className="ml-2">Dispute</Button>}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </TabsContent>
        </Tabs>
    </div>
  )
}
