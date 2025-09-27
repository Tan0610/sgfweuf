import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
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
    <div className={`flex items-center gap-3 p-3 bg-card border border-card-border rounded-lg hover-elevate ${className}`}>
      <Button
        variant="ghost"
        size="icon"
        onClick={handlePlayPause}
        className="hover-elevate flex-shrink-0"
        data-testid={`button-${isPlaying ? 'pause' : 'play'}-audio`}
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </Button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <Volume2 className="w-3 h-3 text-muted-foreground" />
          <span className="text-sm font-medium truncate" data-testid="text-audio-name">
            {audioName}
          </span>
          <span className="text-xs text-muted-foreground" data-testid="text-audio-duration">
            {duration}
          </span>
        </div>
        
        <div className="flex items-end gap-0.5 h-8 overflow-hidden">
          {waveformBars.map((height, index) => (
            <div
              key={index}
              className={`w-1 bg-gradient-to-t transition-all duration-200 ${
                index < (progress / 100) * waveformBars.length
                  ? "from-chart-1 to-chart-2"
                  : "from-muted to-muted-foreground"
              }`}
              style={{ height: `${Math.max(height * 0.8, 10)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}