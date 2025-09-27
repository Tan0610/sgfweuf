import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, Volume2 } from "lucide-react";

interface AudioWaveformProps {
  audioName: string;
  duration?: string;
  className?: string;
  size?: "sm" | "lg";
}

export default function AudioWaveform({ 
  audioName, 
  duration = "0:30", 
  className,
  size = "lg" 
}: AudioWaveformProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const handlePlayPause = () => {
    console.log(`${isPlaying ? 'Pausing' : 'Playing'} audio: ${audioName}`);
    setIsPlaying(!isPlaying);
    
    // Simulate progress update
    if (!isPlaying) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsPlaying(false);
            return 0;
          }
          return prev + 2;
        });
      }, 100);
    }
  };

  // Generate mock waveform data
  const waveformBars = Array.from({ length: size === "sm" ? 20 : 40 }, (_, i) => 
    Math.random() * 100
  );

  return (
    <div className={`group relative overflow-hidden ${className}`}>
      {/* Glassmorphism background */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-chart-1/5 to-chart-2/5 rounded-xl blur-sm opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
      
      <div className="relative flex items-center gap-4 p-4 bg-gradient-to-br from-background/95 to-card/95 backdrop-blur-sm border border-primary/20 rounded-xl hover-elevate shadow-lg group-hover:shadow-xl transition-all duration-300">
        {/* Enhanced Play Button */}
        <div className="relative flex-shrink-0">
          <div className={`absolute inset-0 rounded-full transition-all duration-300 ${
            isPlaying ? 'bg-primary/20 animate-pulse scale-110' : 'bg-primary/10'
          }`} />
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePlayPause}
            className={`relative hover-elevate transition-all duration-300 ${
              isPlaying ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'hover:bg-primary/20'
            }`}
            data-testid={`button-${isPlaying ? 'pause' : 'play'}-audio`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </Button>
          
          {/* Pulse indicator when playing */}
          {isPlaying && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-ping opacity-75" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-3">
          {/* Track Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <Volume2 className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="text-sm font-semibold truncate" data-testid="text-audio-name">
                {audioName}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="outline" className="text-xs font-mono" data-testid="text-audio-duration">
                {duration}
              </Badge>
              {size === "lg" && (
                <Badge variant="secondary" className="text-xs">
                  {isPlaying ? 'Playing' : 'Ready'}
                </Badge>
              )}
            </div>
          </div>
          
          {/* Enhanced Waveform */}
          <div className="relative">
            <div className="flex items-end gap-0.5 h-10 overflow-hidden rounded-md bg-muted/30 p-1">
              {waveformBars.map((height, index) => (
                <div
                  key={index}
                  className={`${size === "sm" ? "w-0.5" : "w-1"} bg-gradient-to-t transition-all duration-300 rounded-full ${
                    index < (progress / 100) * waveformBars.length
                      ? "from-chart-1 via-primary to-chart-2 shadow-sm"
                      : "from-muted to-muted-foreground/60"
                  } ${isPlaying && index === Math.floor((progress / 100) * waveformBars.length) ? 'animate-pulse' : ''}`}
                  style={{ height: `${Math.max(height * 0.9, 15)}%` }}
                />
              ))}
            </div>
            
            {/* Progress overlay */}
            {isPlaying && (
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary/30 to-transparent rounded-md transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            )}
          </div>
          
          {/* Progress indicator for larger size */}
          {size === "lg" && (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-mono">{Math.round(progress)}%</span>
              <span>High Quality • 320kbps</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}