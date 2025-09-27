import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AudioWaveform, Home } from "lucide-react";
import WalletConnect from "./WalletConnect";
import ThemeToggle from "./ThemeToggle";

interface AppHeaderProps {
  onHomeClick?: () => void;
  className?: string;
}

export default function AppHeader({ onHomeClick, className }: AppHeaderProps) {
  return (
    <header className={`sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 ${className}`}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={onHomeClick}
            className="flex items-center gap-2 hover-elevate p-2"
            data-testid="button-home"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-chart-1 rounded-lg flex items-center justify-center">
              <AudioWaveform className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">SonicIPChain</span>
          </Button>
          
          <Badge variant="outline" className="text-xs">
            Beta
          </Badge>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          <WalletConnect />
          <Separator orientation="vertical" className="h-6" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}