import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, Shield, Globe, Zap, Users, Award } from "lucide-react";

export default function About() {
  const features = [
    {
      icon: Mic,
      title: "AI Audio Processing",
      description: "Advanced multilingual speech recognition with real-time translation capabilities"
    },
    {
      icon: Shield,
      title: "Blockchain Security",
      description: "Secure tokenization on Flow blockchain with cryptographic hash verification"
    },
    {
      icon: Globe,
      title: "Global Marketplace",
      description: "Connect creators and consumers worldwide in a decentralized audio economy"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Optimized performance with instant navigation and responsive design"
    },
    {
      icon: Users,
      title: "Community Driven",
      description: "Built by creators, for creators, with transparent and fair reward systems"
    },
    {
      icon: Award,
      title: "Premium Quality",
      description: "High-fidelity audio processing with Apple-style visualizations"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/80 p-4">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-6 py-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary via-chart-1 to-chart-2 bg-clip-text text-transparent">
            About SonicIPChain
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Revolutionizing audio tokenization with cutting-edge AI technology and blockchain security. 
            Transform your voice into valuable digital assets on the Flow blockchain.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Badge variant="outline" className="gap-2 px-4 py-2">
              <Globe className="w-4 h-4" />
              Multilingual Support
            </Badge>
            <Badge variant="outline" className="gap-2 px-4 py-2">
              <Shield className="w-4 h-4" />
              Blockchain Verified
            </Badge>
            <Badge variant="outline" className="gap-2 px-4 py-2">
              <Zap className="w-4 h-4" />
              Lightning Fast
            </Badge>
          </div>
        </div>

        {/* Mission Statement */}
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-lg text-muted-foreground leading-relaxed">
              We believe that every voice has value. SonicIPChain empowers creators to monetize their audio content 
              while providing consumers with authentic, verified audio assets. Our platform combines the latest in 
              AI technology with blockchain security to create a trustworthy, decentralized marketplace.
            </p>
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-center">What Makes Us Special</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="hover-elevate group">
                  <CardHeader>
                    <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-chart-1/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Technology Stack */}
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Technology Stack</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">Frontend</h3>
                <div className="space-y-2">
                  <Badge variant="outline">React + TypeScript</Badge>
                  <Badge variant="outline">Apple-style UI Design</Badge>
                  <Badge variant="outline">Real-time Audio Visualization</Badge>
                  <Badge variant="outline">Responsive & Fast</Badge>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-4">Backend & Blockchain</h3>
                <div className="space-y-2">
                  <Badge variant="outline">Flow Blockchain</Badge>
                  <Badge variant="outline">IPFS Storage</Badge>
                  <Badge variant="outline">Cryptographic Hashing</Badge>
                  <Badge variant="outline">Self Protocol Verification</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Team Values */}
        <div className="text-center space-y-6 py-8">
          <h2 className="text-3xl font-bold">Built with ❤️ for Creators</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Every feature is designed with creators in mind. From seamless onboarding to transparent 
            earnings, we're committed to providing the best possible experience for audio tokenization.
          </p>
        </div>
      </div>
    </div>
  );
}