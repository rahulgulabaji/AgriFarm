'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from 'firebase/firestore';
import type { Gig } from "@/lib/types";
import { format } from 'date-fns';

export default function SubmissionsPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const submissionsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'gigs'),
            // where('farmerId', '==', user.uid), // This is implicit in the rules
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: submissions, isLoading } = useCollection<Gig>(submissionsQuery);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'verified':
                return <Badge className="bg-green-500/20 text-green-700 hover:bg-green-500/30"><CheckCircle className="mr-1 h-3 w-3"/>Verified</Badge>;
            case 'rejected':
                return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3"/>Rejected</Badge>;
            case 'submitted':
                return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3"/>Pending</Badge>;
            case 'open':
                 return <Badge variant="outline">Open</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    }

    const filteredSubmissions = (status?: string) => {
        if (!submissions) return [];
        if (!status || status === 'all') return submissions;
        return submissions.filter(s => s.status === status);
    }
    
    const renderSubmissions = (subs: Gig[]) => {
        if (isLoading) {
            return (
                <div className="flex justify-center items-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            )
        }
        if (!subs || subs.length === 0) {
            return <p className="text-center text-muted-foreground py-8">No submissions found.</p>
        }

        return (
             <div className="grid gap-4 mt-4">
                {subs.map(sub => (
                    <Card key={sub.id}>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">{sub.title}</CardTitle>
                                {getStatusBadge(sub.status)}
                            </div>
                            <CardDescription>
                                {/* @ts-ignore */}
                                Created on: {sub.createdAt ? format(sub.createdAt.toDate(), 'PPP') : '...'}
                                {' | '}
                                Reward: {sub.reward} pts
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* {sub.status === 'rejected' && <p className="text-destructive text-sm mb-4">Reason: {sub.reason}</p>} */}
                            <Button>View Details</Button>
                            {sub.status === 'rejected' && <Button variant="outline" className="ml-2">Dispute</Button>}
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }


  return (
    <div>
        <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">My Submissions</h1>
        </div>
        <Tabs defaultValue="all">
            <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="submitted">Pending</TabsTrigger>
                <TabsTrigger value="verified">Verified</TabsTrigger>
                <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            <TabsContent value="all">{renderSubmissions(filteredSubmissions('all'))}</TabsContent>
            <TabsContent value="submitted">{renderSubmissions(filteredSubmissions('submitted'))}</TabsContent>
            <TabsContent value="verified">{renderSubmissions(filteredSubmissions('verified'))}</TabsContent>
            <TabsContent value="rejected">{renderSubmissions(filteredSubmissions('rejected'))}</TabsContent>
        </Tabs>
    </div>
  )
}
