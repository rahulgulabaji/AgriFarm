'use client';
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Header from "@/components/landing/header";
import Footer from "@/components/landing/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare, Droplets, Users, ShieldCheck, Coins, Store } from "lucide-react";
import { TractorIcon } from "@/components/landing/icons";
import FarmerProfileCard from "@/components/landing/farmer-profile-card";
import Link from "next/link";
import { useAuth } from "@/firebase";
import { signInAnonymously } from "firebase/auth";
import { useRouter } from "next/navigation";

const heroImage = PlaceHolderImages.find(img => img.id === 'hero-background');
const featureImages = {
  microGigs: PlaceHolderImages.find(img => img.id === 'feature-micro-gigs'),
  verification: PlaceHolderImages.find(img => img.id === 'feature-verification'),
  rewards: PlaceHolderImages.find(img => img.id === 'feature-rewards'),
  marketplace: PlaceHolderImages.find(img => img.id === 'feature-marketplace'),
};

export default function Home() {
  const auth = useAuth();
  const router = useRouter();

  const handleDashboardClick = async () => {
    if (!auth) {
      console.error("Auth service is not available.");
      // Optionally show a user-facing error message
      return;
    }
    try {
      await signInAnonymously(auth);
      router.push('/dashboard');
    } catch (error) {
      console.error("Anonymous sign-in failed", error);
    }
  };

  const features = [
    {
      icon: TractorIcon,
      title: "Micro-gigs",
      description: "Access a stream of small, manageable tasks like soil testing and planting, designed to boost your productivity and income.",
      image: featureImages.microGigs
    },
    {
      icon: ShieldCheck,
      title: "Verification",
      description: "Our AI-powered system and community review process ensure that all completed gigs meet quality standards, building trust.",
      image: featureImages.verification
    },
    {
      icon: Coins,
      title: "Rewards",
      description: "Earn points for every verified gig. Redeem your points for cash, supplies, or other valuable rewards in our marketplace.",
      image: featureImages.rewards
    },
    {
      icon: Store,
      title: "Marketplace",
      description: "Connect directly with NGOs and buyers to sell your produce and access sustainable farming resources.",
      image: featureImages.marketplace
    }
  ];

  const metrics = [
    { icon: Droplets, value: "1.2M+", label: "Gallons of water saved" },
    { icon: CheckSquare, value: "50,000+", label: "Micro-gigs completed" },
    { icon: Users, value: "10,000+", label: "Farmers onboarded" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-[70vh] w-full">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              priority
              data-ai-hint={heroImage.imageHint}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-foreground p-4">
            <h1 className="font-headline text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
              Gigifying Farming, Sustaining Futures
            </h1>
            <p className="mt-4 max-w-2xl text-lg md:text-xl">
              Empowering farmers with micro-gigs, rewarding sustainable practices, and building a resilient agricultural ecosystem.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button size="lg" onClick={handleDashboardClick}>
                For Farmers
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="#">For NGOs</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="#">For Buyers</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Value Metrics Section */}
        <section className="py-12 md:py-20 bg-background">
          <div className="container">
            <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-3">
              {metrics.map((metric, index) => (
                <div key={index} className="flex flex-col items-center">
                  <metric.icon className="h-10 w-10 text-primary" />
                  <p className="mt-2 text-3xl font-bold">{metric.value}</p>
                  <p className="text-muted-foreground">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-12 md:py-24 bg-secondary/30">
          <div className="container">
            <div className="text-center">
              <h2 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">How It Works</h2>
              <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                A simple yet powerful platform to transform your farming practices.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <Card key={feature.title} className="flex flex-col overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
                  {feature.image && (
                    <div className="relative h-48 w-full">
                      <Image
                        src={feature.image.imageUrl}
                        alt={feature.title}
                        fill
                        className="object-cover"
                        data-ai-hint={feature.image.imageHint}
                      />
                    </div>
                  )}
                  <CardHeader className="flex-row items-center gap-4">
                     <feature.icon className="h-8 w-8 text-primary" />
                    <CardTitle className="font-headline text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Farmer Profile Showcase */}
        <section className="py-12 md:py-24">
            <div className="container">
                <div className="text-center">
                    <h2 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">From the Field</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                        Meet the farmers leading the charge in sustainable agriculture.
                    </p>
                </div>
                <div className="mt-12 max-w-sm mx-auto">
                    <FarmerProfileCard />
                </div>
            </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 md:py-24 bg-primary/20">
          <div className="container text-center">
            <h2 className="font-headline text-3xl font-bold tracking-tight md:text-4xl text-primary-foreground">
              Ready to Grow with Us?
            </h2>
            <p className="mt-4 max-w-xl mx-auto text-lg text-primary-foreground/80">
              Join a community of forward-thinking farmers and partners. Start earning for your sustainable practices today.
            </p>
            <div className="mt-8">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg py-6 px-8" onClick={handleDashboardClick}>
                Start Earning Micro-Gigs
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
