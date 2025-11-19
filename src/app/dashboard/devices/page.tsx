import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Wifi, BatteryFull } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DevicesPage() {
    const devices = [
        { id: 'dev-001', type: 'Soil Moisture Sensor', last_seen: '2 minutes ago', battery: 95, location: 'Field A' },
        { id: 'dev-002', type: 'Water Flow Meter', last_seen: '5 minutes ago', battery: 80, location: 'Canal B' },
        { id: 'dev-003', type: 'Weather Station', last_seen: '1 minute ago', battery: 99, location: 'Main Barn' },
    ];
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Manage Devices</h1>
        <Button>
            <PlusCircle className="mr-2"/>
            Pair New Device
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {devices.map(device => (
            <Card key={device.id}>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-xl">{device.type}</CardTitle>
                        <Wifi className="text-green-500" />
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">ID: {device.id}</p>
                    <p className="text-sm text-muted-foreground">Location: {device.location}</p>
                    <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2">
                            <BatteryFull className="text-green-500" />
                            <span>{device.battery}%</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Last seen: {device.last_seen}</p>
                    </div>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  )
}
