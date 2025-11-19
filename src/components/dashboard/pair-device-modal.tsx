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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser } from '@/firebase';
import { setDoc, doc, serverTimestamp } from 'firebase/firestore';
import type { Device } from '@/lib/types';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function PairDeviceModal() {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deviceType, setDeviceType] = useState<Device['type'] | ''>('');
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firestore || !user) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in to pair a device.',
      });
      return;
    }
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const deviceId = formData.get('deviceId') as string;
    const location = formData.get('location') as string;

    if (!deviceId || !deviceType || !location) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill out all fields to pair the device.',
      });
      setIsSubmitting(false);
      return;
    }

    const deviceRef = doc(firestore, 'devices', deviceId);
    const newDevice: Omit<Device, 'id'> = {
      farmerId: user.uid,
      type: deviceType as Device['type'],
      location,
      status: 'online', // Assume online upon pairing
      pairedAt: serverTimestamp(),
      lastSeen: serverTimestamp(),
      battery: 100, // Assume full battery on pairing
    };

    try {
      await setDocumentNonBlocking(deviceRef, newDevice);
      toast({
        title: 'Device Paired!',
        description: `Device ${deviceId} has been added to your account.`,
      });
      setOpen(false);
      // Reset form state
      event.currentTarget.reset();
      setDeviceType('');
    } catch (error) {
      console.error('Failed to pair device:', error);
      toast({
        variant: 'destructive',
        title: 'Pairing Failed',
        description:
          'Could not pair the device. Please check the ID and try again.',
      });
    }

    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2" />
          Pair New Device
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Pair a New IoT Device</DialogTitle>
          <DialogDescription>
            Enter the device's unique ID and information to link it to your
            farm.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="deviceId" className="text-right">
                Device ID
              </Label>
              <Input
                id="deviceId"
                name="deviceId"
                placeholder="e.g., soil-sensor-a4f1"
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right">
                Type
              </Label>
              <Select
                onValueChange={(value) => setDeviceType(value as Device['type'])}
                required
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a device type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Soil Moisture Sensor">
                    Soil Moisture Sensor
                  </SelectItem>
                  <SelectItem value="Water Flow Meter">
                    Water Flow Meter
                  </SelectItem>
                  <SelectItem value="Weather Station">Weather Station</SelectItem>
                  <SelectItem value="Drone">Drone</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="location" className="text-right">
                Location
              </Label>
              <Input
                id="location"
                name="location"
                placeholder="e.g., Field A, Row 5"
                className="col-span-3"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Pairing...' : 'Pair Device'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

    