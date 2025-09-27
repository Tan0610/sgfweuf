import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Upload, TrendingUp, DollarSign, Music } from "lucide-react";
import IdentityVerification from "./IdentityVerification";
import LiveMicrophone from "./LiveMicrophone";
import AudioUploadZone from "./AudioUploadZone";
import AttributeSelector from "./AttributeSelector";
import TokenizationProgress from "./TokenizationProgress";

interface SellerDashboardProps {
  className?: string;
}

export default function SellerDashboard({ className }: SellerDashboardProps) {
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([]);
  const [isTokenizing, setIsTokenizing] = useState(false);

  // Mock dashboard stats
  const stats = [
    {
      title: "Total Tokens",
      value: "12",
      change: "+3 this month",
      icon: Music,
      color: "text-blue-600"
    },
    {
      title: "Total Earnings",
      value: "4.2 FLOW",
      change: "+0.8 FLOW",
      icon: DollarSign,
      color: "text-green-600"
    },
    {
      title: "Downloads",
      value: "127",
      change: "+23 this week",
      icon: TrendingUp,
      color: "text-purple-600"
    }
  ];

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Dashboard Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
          IP Seller Portal
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Upload, tokenize, and monetize your audio assets with blockchain security
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold" data-testid={`text-stat-${stat.title.toLowerCase().replace(' ', '-')}`}>
                      {stat.value}
                    </p>
                    <p className="text-xs text-green-600">{stat.change}</p>
                  </div>
                  <Icon className={`w-8 h-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload" className="gap-2" data-testid="tab-upload">
            <Upload className="w-4 h-4" />
            Upload & Tokenize
          </TabsTrigger>
          <TabsTrigger value="manage" data-testid="tab-manage">
            My Tokens
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Identity Verification */}
              <IdentityVerification />
              
              {/* Live Microphone */}
              <LiveMicrophone 
                onRecordingComplete={(audioBlob) => {
                  console.log('Audio recorded:', audioBlob.size + ' bytes');
                  setIsTokenizing(true);
                }}
              />
              
              {/* Audio Upload */}
              <AudioUploadZone />
              
              {/* Tokenization Progress */}
              {isTokenizing && (
                <TokenizationProgress 
                  audioFileName="voice-sample.mp3"
                  onComplete={() => setIsTokenizing(false)}
                />
              )}
            </div>
            
            <div className="space-y-6">
              {/* Attribute Selection */}
              <AttributeSelector 
                selectedAttributes={selectedAttributes}
                onAttributeChange={setSelectedAttributes}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="manage" className="mt-8">
          <Card className="hover-elevate">
            <CardHeader>
              <CardTitle>My Audio Tokens</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Music className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Your tokenized audio assets will appear here</p>
                <p className="text-sm">Upload your first audio file to get started</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="mt-8">
          <Card className="hover-elevate">
            <CardHeader>
              <CardTitle>Performance Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Detailed analytics and insights coming soon</p>
                <p className="text-sm">Track your token performance and earnings</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}