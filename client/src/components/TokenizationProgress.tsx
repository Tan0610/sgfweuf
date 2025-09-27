import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Clock, Loader2, ExternalLink } from "lucide-react";

interface TokenizationStep {
  id: string;
  title: string;
  status: "pending" | "processing" | "completed" | "failed";
  description: string;
}

interface TokenizationProgressProps {
  audioFileName: string;
  onComplete?: () => void;
  className?: string;
}

export default function TokenizationProgress({ 
  audioFileName, 
  onComplete, 
  className 
}: TokenizationProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [transactionHash] = useState("0xA1B2C3...DEF456"); // Mock transaction hash
  
  const [steps, setSteps] = useState<TokenizationStep[]>([
    {
      id: "upload",
      title: "Upload to IPFS",
      status: "completed",
      description: "File encrypted and stored on IPFS via Lighthouse SDK"
    },
    {
      id: "metadata",
      title: "Generate Metadata",
      status: "processing",
      description: "Creating token metadata with attributes"
    },
    {
      id: "mint",
      title: "Mint on Flow",
      status: "pending",
      description: "Deploy Cadence smart contract and mint NFT"
    },
    {
      id: "verify",
      title: "Verify Token",
      status: "pending",
      description: "Confirm token creation on Flow blockchain"
    }
  ]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    const startProgress = () => {
      interval = setInterval(() => {
        setSteps(prevSteps => {
          const newSteps = [...prevSteps];
          const processingIndex = newSteps.findIndex(step => step.status === "processing");
          
          if (processingIndex !== -1) {
            newSteps[processingIndex].status = "completed";
            
            if (processingIndex + 1 < newSteps.length) {
              newSteps[processingIndex + 1].status = "processing";
              setCurrentStep(processingIndex + 1);
            } else {
              // All steps completed - call onComplete after state update
              setTimeout(() => onComplete?.(), 100);
            }
          }
          
          return newSteps;
        });
      }, 3000);
    };

    startProgress();
    return () => clearInterval(interval);
  }, [onComplete]);

  const completedSteps = steps.filter(step => step.status === "completed").length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  const getStepIcon = (step: TokenizationStep) => {
    switch (step.status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "processing":
        return <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />;
      case "failed":
        return <CheckCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <Card className={`hover-elevate ${className}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg" data-testid="text-tokenization-title">
            Tokenizing Audio
          </CardTitle>
          <Badge variant="outline" data-testid="badge-progress-percentage">
            {Math.round(progressPercentage)}%
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground" data-testid="text-audio-filename">
          {audioFileName}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <Progress value={progressPercentage} className="w-full" />
        
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-start gap-3">
              {getStepIcon(step)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-sm font-medium ${
                    step.status === "completed" ? "text-green-600" : 
                    step.status === "processing" ? "text-blue-600" : 
                    "text-muted-foreground"
                  }`} data-testid={`text-step-${step.id}`}>
                    {step.title}
                  </span>
                  {step.status === "processing" && (
                    <Badge variant="secondary" className="text-xs">
                      In Progress
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        
        {completedSteps === steps.length && (
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">
                  Tokenization Complete!
                </p>
                <p className="text-xs text-muted-foreground font-mono">
                  TX: {transactionHash}
                </p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 hover-elevate"
                data-testid="button-view-on-explorer"
              >
                <ExternalLink className="w-3 h-3" />
                View on Explorer
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}