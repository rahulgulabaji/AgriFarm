import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Leaf, Bot, Calendar, Droplets, Languages, Sparkles, Syringe, TestTube2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SmartFarmingPage() {
    const features = [
        { 
            icon: TestTube2,
            title: "AI Crop Stage Recognition", 
            description: "Automatically identify the growth stage of your crops from photos to time your actions perfectly." 
        },
        { 
            icon: Droplets,
            title: "AI Irrigation Recommendation", 
            description: "Get smart recommendations on when and how much to water your crops, saving water and improving yield." 
        },
        { 
            icon: Syringe,
            title: "AI Disease/Pest Early Detection", 
            description: "Upload photos of your plants to detect diseases and pests early, with recommendations for treatment." 
        },
        { 
            icon: Sparkles,
            title: "AI Yield Prediction", 
            description: "Forecast your crop yield based on historical data, weather patterns, and current crop health." 
        },
        { 
            icon: Leaf,
            title: "AI Fertilizer Schedule", 
            description: "Receive a customized fertilizer schedule for your specific crops and soil conditions." 
        },
        { 
            icon: Languages,
            title: "Voice-based Assistant", 
            description: "Interact with the AgriGigs platform using your local language through our voice assistant." 
        },
        { 
            icon: Bot,
            title: "AI Agent for Gig Suggestions", 
            description: "An AI agent that suggests tomorrow’s most important micro-gigs based on weather forecasts and crop data." 
        },
        { 
            icon: BrainCircuit,
            title: "Crop Health Scoring", 
            description: "Get a comprehensive health score for your crops based on analysis of images and sensor data." 
        }
    ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Smart Farming AI Features</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {features.map(feature => (
            <Card key={feature.title} className="flex flex-col">
                <CardHeader className="flex-row items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-md">
                        <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                    <CardDescription>{feature.description}</CardDescription>
                </CardContent>
                <div className="p-6 pt-0">
                    <Button variant="outline">Learn More</Button>
                </div>
            </Card>
        ))}
      </div>
    </div>
  )
}
