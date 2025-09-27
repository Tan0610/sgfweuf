import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Upload, TrendingUp, DollarSign, Music, Mic, Lock } from "lucide-react";
import IdentityVerification from "./IdentityVerification";
import SimpleMicrophone from "./SimpleMicrophone";
import AudioUploadZone from "./AudioUploadZone";
import AttributeSelector from "./AttributeSelector";
import TokenizationProgress from "./TokenizationProgress";

interface SellerDashboardProps {
  className?: string;
  shouldStartTokenizing?: boolean;
}

type WorkflowStep = "idle" | "identity" | "recording" | "attributes" | "tokenizing";

export default function SellerDashboard({ className, shouldStartTokenizing = false }: SellerDashboardProps) {
  const [, setLocation] = useLocation();
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([]);
  const [isTokenizing, setIsTokenizing] = useState(false);
  const [workflowStep, setWorkflowStep] = useState<WorkflowStep>("idle");
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [hasRecordedAudio, setHasRecordedAudio] = useState(false);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [audioHash, setAudioHash] = useState<string | null>(null);

  // Handle incoming tokenization request from attributes page
  useEffect(() => {
    if (shouldStartTokenizing) {
      console.log("Starting tokenization from attributes page");
      setWorkflowStep("tokenizing");
      setIsTokenizing(true);
      setHasRecordedAudio(true); // Assume we have audio if we're tokenizing
    }
  }, [shouldStartTokenizing]);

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

  const handleStartTokenizing = () => {
    console.log("Start tokenizing clicked - showing verification modal");
    setWorkflowStep("identity");
    setIsVerificationModalOpen(true);
  };

  const handleVerificationComplete = () => {
    console.log("Identity verification completed");
    setIsVerified(true);
    setIsVerificationModalOpen(false);
    setWorkflowStep("recording");
  };

  const handleAudioRecorded = (audioBlob: Blob, hash?: string) => {
    console.log("Audio recorded successfully, navigating to attributes page");
    setRecordedAudioBlob(audioBlob);
    setHasRecordedAudio(true);
    if (hash) {
      setAudioHash(hash);
      // Store hash in sessionStorage for attributes page
      sessionStorage.setItem('audioHash', hash);
    }
    // Navigate to attributes page using wouter (fast client-side routing)
    setLocation("/attributes");
  };

  const handleAttributesSelected = () => {
    console.log("Attributes selected, starting tokenization");
    setWorkflowStep("tokenizing");
    setIsTokenizing(true);
  };

  const handleFileUploaded = () => {
    console.log("File uploaded, navigating to attributes page");
    // Navigate to attributes page using wouter (fast client-side routing)
    setLocation("/attributes");
  };

  const handleTokenizationComplete = () => {
    console.log("Tokenization completed");
    setIsTokenizing(false);
    setWorkflowStep("idle");
    setIsVerified(false);
    setHasRecordedAudio(false);
    setRecordedAudioBlob(null);
    setSelectedAttributes([]);
  };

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
                    <p className="text-2xl font-bold text-primary" data-testid={`text-stat-${stat.title.toLowerCase().replace(' ', '-')}`}>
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
          {workflowStep === "idle" && (
            <div className="text-center space-y-8">
              <div className="mx-auto max-w-2xl space-y-4">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary/20 to-chart-1/20 rounded-2xl flex items-center justify-center">
                  <Mic className="w-12 h-12 text-primary" />
                </div>
                <h2 className="text-2xl font-semibold">Ready to Tokenize Your Audio?</h2>
                <p className="text-muted-foreground">
                  Transform your voice into valuable blockchain assets with our secure tokenization process
                </p>
                <Button 
                  onClick={handleStartTokenizing}
                  size="lg"
                  className="gap-3 hover-elevate bg-gradient-to-r from-primary to-chart-1 hover:from-primary/90 hover:to-chart-1/90 shadow-lg hover:shadow-primary/25"
                  data-testid="button-start-tokenizing"
                >
                  <Mic className="w-5 h-5" />
                  Start Tokenizing
                </Button>
              </div>
            </div>
          )}

          {/* Audio input section - Always visible */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Live Microphone - Always visible above upload section */}
              <SimpleMicrophone 
                onRecordingComplete={handleAudioRecorded}
                disabled={!isVerified}
              />
              
              {/* Audio Upload - Always visible */}
              <AudioUploadZone 
                onFileUploaded={isVerified ? handleFileUploaded : () => {
                  // If not verified, trigger verification process
                  setWorkflowStep("identity");
                  setIsVerificationModalOpen(true);
                }}
              />
              
              {/* Tokenization Progress */}
              {workflowStep === "tokenizing" && (
                <TokenizationProgress 
                  audioFileName="voice-sample.mp3"
                  onComplete={handleTokenizationComplete}
                />
              )}
            </div>
            
            <div className="space-y-6">
              {/* Show verification notice when not verified */}
              {workflowStep === "idle" && (
                <Card className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-orange-500/20 rounded-full flex items-center justify-center mt-0.5">
                        <Lock className="w-3 h-3 text-orange-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-orange-900 dark:text-orange-100 mb-1">
                          Verification Required
                        </h4>
                        <p className="text-sm text-orange-700 dark:text-orange-300">
                          Complete identity verification to start recording or uploading audio files.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {/* Attributes are now handled on separate page */}
            </div>
          </div>

          {/* Identity Verification Modal */}
          <Dialog open={isVerificationModalOpen} onOpenChange={setIsVerificationModalOpen}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Upload className="w-4 h-4 text-primary" />
                  </div>
                  Identity Verification Required
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Before you can tokenize audio, we need to verify your identity using Self Protocol for security and compliance.
                </p>
                <IdentityVerification 
                  onVerificationComplete={handleVerificationComplete}
                  compact={true}
                />
              </div>
            </DialogContent>
          </Dialog>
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