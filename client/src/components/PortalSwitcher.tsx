import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, ShoppingBag } from "lucide-react";

export type PortalMode = "seller" | "consumer";

interface PortalSwitcherProps {
  mode: PortalMode;
  onModeChange: (mode: PortalMode) => void;
  className?: string;
}

export default function PortalSwitcher({ mode, onModeChange, className }: PortalSwitcherProps) {
  return (
    <div className={`flex rounded-lg bg-muted p-1 ${className}`}>
      <Button
        variant={mode === "seller" ? "default" : "ghost"}
        size="sm"
        onClick={() => onModeChange("seller")}
        className={`flex items-center gap-2 hover-elevate ${mode === "seller" ? "bg-primary" : ""}`}
        data-testid="button-seller-portal"
      >
        <Upload className="w-4 h-4" />
        IP Seller
      </Button>
      <Button
        variant={mode === "consumer" ? "default" : "ghost"}
        size="sm"
        onClick={() => onModeChange("consumer")}
        className={`flex items-center gap-2 hover-elevate ${mode === "consumer" ? "bg-primary" : ""}`}
        data-testid="button-consumer-portal"
      >
        <ShoppingBag className="w-4 h-4" />
        IP Consumer
      </Button>
    </div>
  );
}