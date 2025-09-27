import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, Unlink } from "lucide-react";

interface WalletConnectProps {
  className?: string;
}

export default function WalletConnect({ className }: WalletConnectProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [address] = useState("0x742...AB3C"); // Mock address

  const handleConnect = () => {
    console.log("Wallet connection triggered");
    setIsConnected(!isConnected);
  };

  if (isConnected) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Badge variant="secondary" className="text-xs font-mono" data-testid="badge-wallet-address">
          {address}
        </Badge>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleConnect}
          className="hover-elevate"
          data-testid="button-disconnect-wallet"
        >
          <Unlink className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <Button 
      onClick={handleConnect}
      className="hover-elevate gap-2"
      data-testid="button-connect-wallet"
    >
      <Wallet className="w-4 h-4" />
      Connect Flow Wallet
    </Button>
  );
}