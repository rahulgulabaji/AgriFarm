'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Wifi, BatteryFull, Loader2 } from 'lucide-react';
import PairDeviceModal from '@/components/dashboard/pair-device-modal';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import type { Device } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function DevicesPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const devicesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'devices'),
      where('farmerId', '==', user.uid)
    );
  }, [user, firestore]);

  const { data: devices, isLoading } = useCollection<Device>(devicesQuery);

  const getBatteryIcon = (level?: number) => {
    if (level === undefined) return <BatteryFull className="text-gray-400" />;
    if (level > 75) return <BatteryFull className="text-green-500" />;
    if (level > 25) return <BatteryFull className="text-yellow-500" />; // Assuming you add a medium icon
    return <BatteryFull className="text-red-500" />; // Assuming you add a low icon
  };
  
  const formatLastSeen = (lastSeen: any) => {
    if (!lastSeen) return 'never';
    // Firebase timestamps can be seconds/nanoseconds objects
    if (lastSeen instanceof Timestamp) {
      return `${formatDistanceToNow(lastSeen.toDate())} ago`;
    }
    return 'just now';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Manage Devices</h1>
        <PairDeviceModal />
      </div>
       {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {devices && devices.length > 0 ? (
             devices.map((device) => (
                <Card key={device.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">{device.type}</CardTitle>
                       <Wifi className={device.status === 'online' ? "text-green-500" : "text-gray-400"} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">ID: {device.id}</p>
                    <p className="text-sm text-muted-foreground">
                      Location: {device.location}
                    </p>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2">
                        {getBatteryIcon(device.battery)}
                        <span>{device.battery !== undefined ? `${device.battery}%` : 'N/A'}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Last seen: {formatLastSeen(device.lastSeen)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
          ) : (
             <Card className="md:col-span-3 flex items-center justify-center py-16">
                 <div className="text-center">
                    <h3 className="text-xl font-semibold">No Devices Found</h3>
                    <p className="text-muted-foreground mt-2">Pair your first IoT device to get started.</p>
                 </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

    