import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AudioWaveform, Home, Info, Mail, User, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";
import WalletConnect from "./WalletConnect";
import ThemeToggle from "./ThemeToggle";

interface AppHeaderProps {
  onHomeClick?: () => void;
  className?: string;
}

export default function AppHeader({ onHomeClick, className }: AppHeaderProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/about", label: "About", icon: Info },
    { href: "/contact", label: "Contact", icon: Mail },
    { href: "/profile", label: "Profile", icon: User }
  ];

  return (
    <header className={`sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 ${className}`}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-6">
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

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className="gap-2 hover-elevate"
                    data-testid={`nav-${item.label.toLowerCase()}`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          <WalletConnect />
          <Separator orientation="vertical" className="h-6" />
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 hover-elevate text-muted-foreground hover:text-foreground"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}