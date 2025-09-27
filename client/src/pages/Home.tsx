import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import HeroSection from "@/components/HeroSection";
import PortalSwitcher, { PortalMode } from "@/components/PortalSwitcher";
import SellerDashboard from "../components/SellerDashboard";
import AudioMarketplace from "@/components/AudioMarketplace";

export default function Home() {
  const [portalMode, setPortalMode] = useState<PortalMode>("seller");
  const [showPortal, setShowPortal] = useState(false);
  const [shouldStartTokenizing, setShouldStartTokenizing] = useState(false);

  // Check for tokenize parameter in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('tokenize') === 'true') {
      console.log("Tokenize parameter detected - showing portal and starting tokenization");
      setShowPortal(true);
      setShouldStartTokenizing(true);
      // Clean up URL
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const handleGetStarted = () => {
    console.log("Get started clicked - showing portal");
    setShowPortal(true);
  };

  if (!showPortal) {
    return <HeroSection onGetStarted={handleGetStarted} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Portal Switcher */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center mb-8">
          <PortalSwitcher 
            mode={portalMode} 
            onModeChange={setPortalMode}
          />
        </div>

        {/* Portal Content */}
        {portalMode === "seller" ? (
          <SellerDashboard shouldStartTokenizing={shouldStartTokenizing} />
        ) : (
          <AudioMarketplace />
        )}
      </div>
    </div>
  );
}