'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, Package, Receipt, Loader2 } from "lucide-react";
import { useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import type { Farmer } from "@/lib/types";

export default function WalletPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const farmerRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'farmers', user.uid);
    }, [user, firestore]);
    const { data: farmer, isLoading: isLoadingFarmer } = useDoc<Farmer>(farmerRef);

    const walletHistory = [
        {id:"t1",type:"award",amount:20,date:"2025-11-17", description: "Drip irrigation check"},
        {id:"t2",type:"award",amount:30,date:"2025-11-16", description: "Pest Scouting"},
        {id:"t3",type:"redemption",amount:-100,date:"2025-11-15", description: "Marketplace: 10kg fertilizer"},
    ];

    if (isUserLoading || isLoadingFarmer) {
        return (
            <div className="flex w-full items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{farmer?.walletBalance || 0} Points</div>
            <p className="text-xs text-muted-foreground">Ready to redeem</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Balance</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">60 Points</div>
            <p className="text-xs text-muted-foreground">From submitted gigs</p>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-2">
             <Button size="lg">Redeem on Marketplace</Button>
             <Button size="lg" variant="outline">Cash Out</Button>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>Your recent rewards and redemptions.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                {walletHistory.map(tx => (
                    <div key={tx.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="bg-muted p-3 rounded-md">
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-semibold">{tx.description}</p>
                                <p className="text-sm text-muted-foreground">{tx.date}</p>
                            </div>
                        </div>
                        <div className={`text-lg font-bold ${tx.type === 'award' ? 'text-green-500' : 'text-red-500'}`}>
                            {tx.type === 'award' ? '+' : ''}{tx.amount}
                        </div>
                    </div>
                ))}
            </div>
        </CardContent>
      </Card>
    </div>
  )
}
