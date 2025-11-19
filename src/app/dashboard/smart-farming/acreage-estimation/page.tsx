'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import AcreageEstimationModal from '@/components/dashboard/acreage-estimation-modal';
import { Scaling } from 'lucide-react';

export default function AcreageEstimationPage() {
  const feature = {
    icon: Scaling,
    title: 'AI Acreage Estimation',
    longDescription:
      'Get a quick estimate of your land area. Upload a clear, wide photo of your field, and our AI will analyze it to provide an approximate acreage. This tool uses visual cues and landmarks to estimate scale, helping you with planning and reporting.',
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <feature.icon className="w-12 h-12 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl">{feature.title}</CardTitle>
          <CardDescription className="text-lg">
            {feature.longDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-muted-foreground">Try it now!</p>
          <AcreageEstimationModal />
        </CardContent>
      </Card>
    </div>
  );
}
