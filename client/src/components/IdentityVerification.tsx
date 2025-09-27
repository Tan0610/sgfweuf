import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, ShieldCheck, ShieldAlert, User } from "lucide-react";

type VerificationStatus = "unverified" | "pending" | "verified" | "failed";

interface IdentityVerificationProps {
  className?: string;
}

export default function IdentityVerification({ className }: IdentityVerificationProps) {
  const [status, setStatus] = useState<VerificationStatus>("unverified");

  const handleVerify = () => {
    console.log("Identity verification triggered");
    setStatus("pending");
    
    // Simulate verification process
    setTimeout(() => {
      setStatus("verified");
    }, 3000);
  };

  const getStatusConfig = () => {
    switch (status) {
      case "verified":
        return {
          icon: ShieldCheck,
          color: "text-green-600",
          badge: "Verified",
          badgeVariant: "secondary" as const,
          message: "Identity verified via Self Protocol"
        };
      case "pending":
        return {
          icon: Shield,
          color: "text-yellow-600",
          badge: "Pending",
          badgeVariant: "secondary" as const,
          message: "Verification in progress..."
        };
      case "failed":
        return {
          icon: ShieldAlert,
          color: "text-red-600",
          badge: "Failed",
          badgeVariant: "destructive" as const,
          message: "Verification failed. Please try again."
        };
      default:
        return {
          icon: User,
          color: "text-muted-foreground",
          badge: "Not Verified",
          badgeVariant: "outline" as const,
          message: "Complete identity verification to start tokenizing"
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <Card className={`hover-elevate ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${config.color}`} />
            <span className="font-medium" data-testid="text-verification-title">
              Self Protocol ID
            </span>
          </div>
          <Badge variant={config.badgeVariant} data-testid="badge-verification-status">
            {config.badge}
          </Badge>
        </div>
        
        <p className="text-sm text-muted-foreground mb-3" data-testid="text-verification-message">
          {config.message}
        </p>
        
        {status === "unverified" && (
          <Button 
            onClick={handleVerify}
            size="sm"
            className="w-full hover-elevate"
            data-testid="button-start-verification"
          >
            Start Verification
          </Button>
        )}
        
        {status === "pending" && (
          <div className="flex items-center gap-2 text-sm">
            <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin" />
            <span>Verifying with Celo blockchain...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}