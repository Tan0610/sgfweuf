import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Shield, Globe, Zap } from "lucide-react";
import heroImage from "@assets/generated_images/waveform_hero_background_b7f06f74.png";

interface HeroSectionProps {
  onGetStarted: () => void;
  className?: string;
}

export default function HeroSection({ onGetStarted, className }: HeroSectionProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Background Image with Dark Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/95" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-24 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Badge */}
          <Badge variant="outline" className="mx-auto backdrop-blur-sm bg-background/50">
            <Zap className="w-3 h-3 mr-1" />
            Powered by Flow, Self Protocol & IPFS
          </Badge>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Tokenize Your{" "}
            <span className="bg-gradient-to-r from-primary to-chart-1 bg-clip-text text-transparent">
              Voice Assets
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Securely store, tokenize, and monetize your audio with blockchain technology. 
            Privacy-first identity verification and encrypted decentralized storage.
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/20 backdrop-blur-sm border border-border/50">
              <Shield className="w-4 h-4 text-green-500" />
              <span>Self Protocol Verified</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/20 backdrop-blur-sm border border-border/50">
              <Globe className="w-4 h-4 text-blue-500" />
              <span>IPFS Encrypted Storage</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/20 backdrop-blur-sm border border-border/50">
              <Play className="w-4 h-4 text-purple-500" />
              <span>Flow Blockchain</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button 
              size="lg"
              onClick={onGetStarted}
              className="hover-elevate text-lg px-8 py-6 bg-primary backdrop-blur-sm"
              data-testid="button-get-started"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Tokenizing
            </Button>
            <Button 
              variant="outline"
              size="lg"
              className="hover-elevate text-lg px-8 py-6 backdrop-blur-sm bg-background/50 border-border/50"
              data-testid="button-explore-marketplace"
            >
              Explore Marketplace
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 pt-16 max-w-lg mx-auto">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-stat-tokens">
                1,247
              </div>
              <div className="text-sm text-muted-foreground">Tokens Minted</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-stat-creators">
                342
              </div>
              <div className="text-sm text-muted-foreground">Active Creators</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-stat-volume">
                15.8 ETH
              </div>
              <div className="text-sm text-muted-foreground">Total Volume</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}