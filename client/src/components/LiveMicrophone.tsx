import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Mic, MicOff, Square, Download, Volume2, Radio, Waves } from "lucide-react";

interface LiveMicrophoneProps {
  onRecordingComplete?: (audioBlob: Blob) => void;
  className?: string;
  disabled?: boolean;
}

export default function LiveMicrophone({ onRecordingComplete, className, disabled = false }: LiveMicrophoneProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [liveCaption, setLiveCaption] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasPermission, setHasPermission] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>();
  const timerRef = useRef<NodeJS.Timeout>();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setLiveCaption(finalTranscript || interimTranscript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.log('Speech recognition error:', event.error);
      };
    }
  }, []);

  // Audio visualization
  const visualizeAudio = () => {
    if (!analyserRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!analyserRef.current) return;

      analyserRef.current.getByteFrequencyData(dataArray);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      // Calculate average audio level
      const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
      setAudioLevel(average);

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height * 0.8;

        // Create gradient
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        gradient.addColorStop(0, '#3b82f6'); // Blue
        gradient.addColorStop(0.5, '#8b5cf6'); // Purple
        gradient.addColorStop(1, '#06b6d4'); // Cyan

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }

      if (isRecording || isListening) {
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw();
  };

  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      streamRef.current = stream;
      setHasPermission(true);

      // Setup audio context for visualization
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);

      return stream;
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setHasPermission(false);
      return null;
    }
  };

  const startListening = async () => {
    console.log('Starting live audio listening');
    const stream = await requestMicrophonePermission();
    if (!stream) return;

    setIsListening(true);
    visualizeAudio();

    // Start speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.log('Speech recognition already started');
      }
    }
  };

  const stopListening = () => {
    console.log('Stopping live audio listening');
    setIsListening(false);
    setLiveCaption("");

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startRecording = async () => {
    console.log('Starting audio recording');
    const stream = streamRef.current || await requestMicrophonePermission();
    if (!stream) return;

    setIsRecording(true);
    setRecordingTime(0);
    visualizeAudio();

    // Start timer
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);

    // Setup media recorder
    mediaRecorderRef.current = new MediaRecorder(stream);
    const chunks: BlobPart[] = [];

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(chunks, { type: 'audio/wav' });
      onRecordingComplete?.(audioBlob);
    };

    mediaRecorderRef.current.start();

    // Start speech recognition for captions
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.log('Speech recognition already started');
      }
    }
  };

  const stopRecording = () => {
    console.log('Stopping audio recording');
    setIsRecording(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAudioLevelColor = () => {
    if (audioLevel < 50) return 'bg-green-500';
    if (audioLevel < 100) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  useEffect(() => {
    return () => {
      stopListening();
      stopRecording();
    };
  }, []);

  return (
    <Card className={`hover-elevate overflow-hidden relative ${className}`}>
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-chart-1/5 to-chart-2/5 opacity-50" />
      <div className={`absolute inset-0 transition-opacity duration-500 ${(isRecording || isListening) ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-blue-500/10 to-purple-500/10 animate-pulse" />
      </div>
      
      <CardHeader className="relative z-10">
        <CardTitle className="flex items-center justify-between" data-testid="text-microphone-title">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg transition-all duration-300 ${
              isRecording ? 'bg-red-500/20 animate-pulse' : 
              isListening ? 'bg-blue-500/20 animate-pulse' : 
              'bg-primary/20'
            }`}>
              <Volume2 className={`w-5 h-5 transition-colors duration-300 ${
                isRecording ? 'text-red-500' : 
                isListening ? 'text-blue-500' : 
                'text-primary'
              }`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Live Microphone</h3>
              <p className="text-sm text-muted-foreground">
                Professional audio capture with AI-powered features
              </p>
            </div>
          </div>
          
          {(isRecording || isListening) && (
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full animate-pulse ${
                isRecording ? 'bg-red-500' : 'bg-blue-500'
              }`} />
              <Badge variant="secondary" className="gap-1">
                <Radio className="w-3 h-3" />
                {isRecording ? 'Recording' : 'Live'}
              </Badge>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6 relative z-10">
        {/* Audio Visualization */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-chart-1/20 via-chart-2/20 to-primary/20 rounded-xl blur-sm opacity-50 group-hover:opacity-75 transition-opacity duration-300" />
          <div className="relative bg-gradient-to-br from-background/95 to-card/95 backdrop-blur-sm border-2 border-primary/20 rounded-xl p-4 shadow-lg">
            <canvas
              ref={canvasRef}
              width={500}
              height={140}
              className="w-full h-32 rounded-lg"
              data-testid="canvas-audio-visualization"
            />
            
            {/* Audio Level Meter */}
            {(isRecording || isListening) && (
              <div className="absolute top-2 right-2 space-y-2">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${getAudioLevelColor()}`} />
                  <span className="text-xs font-mono">{Math.round(audioLevel)}dB</span>
                </div>
                <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-150 ${getAudioLevelColor()}`}
                    style={{ width: `${Math.min((audioLevel / 150) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
            
            {/* Waveform Overlay */}
            {!(isRecording || isListening) && (
              <div className="absolute inset-4 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Waves className="w-8 h-8 text-muted-foreground mx-auto opacity-50" />
                  <p className="text-sm text-muted-foreground">
                    {disabled ? "Complete identity verification to record audio" : "Start recording to see live waveform"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Controls */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-4">
            {!isListening && !isRecording && (
              <>
                <Button
                  onClick={startListening}
                  variant="outline"
                  size="lg"
                  disabled={disabled}
                  className="gap-3 hover-elevate border-2 border-blue-500/30 hover:border-blue-500/60 hover:bg-blue-500/10 transition-all duration-300"
                  data-testid="button-start-listening"
                >
                  <div className="relative">
                    <Mic className="w-5 h-5" />
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-ping" />
                  </div>
                  Live Listen
                </Button>
                <Button
                  onClick={startRecording}
                  size="lg"
                  disabled={disabled}
                  className="gap-3 hover-elevate bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 shadow-lg hover:shadow-red-500/25 transition-all duration-300"
                  data-testid="button-start-recording"
                >
                  <div className="relative">
                    <Mic className="w-5 h-5" />
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-pulse" />
                  </div>
                  Start Recording
                </Button>
              </>
            )}

            {isListening && !isRecording && (
              <Button
                onClick={stopListening}
                variant="outline"
                size="lg"
                className="gap-3 hover-elevate border-2 border-blue-500/50 bg-blue-500/10 hover:bg-blue-500/20 transition-all duration-300"
                data-testid="button-stop-listening"
              >
                <MicOff className="w-5 h-5" />
                Stop Listening
              </Button>
            )}

            {isRecording && (
              <div className="flex items-center gap-4">
                <Button
                  onClick={stopRecording}
                  variant="destructive"
                  size="lg"
                  className="gap-3 hover-elevate bg-gradient-to-r from-red-600 to-red-700 shadow-lg animate-pulse"
                  data-testid="button-stop-recording"
                >
                  <Square className="w-5 h-5" />
                  Stop Recording
                </Button>
                <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  <span className="font-mono text-lg font-semibold text-red-600" data-testid="badge-recording-time">
                    {formatTime(recordingTime)}
                  </span>
                </div>
              </div>
            )}
          </div>
          
          {/* Recording Progress Bar */}
          {isRecording && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Recording in progress...</span>
                <span>{formatTime(recordingTime)} / 5:00</span>
              </div>
              <Progress 
                value={(recordingTime / 300) * 100} 
                className="h-2 bg-red-100 dark:bg-red-900/20"
              />
            </div>
          )}
        </div>

        {/* Enhanced Live Captions */}
        {(isRecording || isListening) && (
          <>
            <Separator className="my-6" />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <Volume2 className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">AI Live Captions</h4>
                    <p className="text-xs text-muted-foreground">Real-time speech recognition</p>
                  </div>
                </div>
                <Badge 
                  variant={liveCaption ? "default" : "outline"} 
                  className={`transition-all duration-300 ${liveCaption ? 'animate-pulse' : ''}`}
                >
                  {liveCaption ? 'Active' : 'Listening...'}
                </Badge>
              </div>
              
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-chart-1/10 to-chart-2/10 rounded-lg blur-sm opacity-50" />
                <div 
                  className="relative min-h-[80px] p-4 bg-gradient-to-br from-background/95 to-card/95 backdrop-blur-sm border border-primary/20 rounded-lg text-sm transition-all duration-300 group-hover:shadow-lg"
                  data-testid="text-live-caption"
                >
                  {liveCaption ? (
                    <span className="text-foreground leading-relaxed">{liveCaption}</span>
                  ) : (
                    <div className="flex items-center justify-center h-16">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        <span className="italic">Speak to see live captions...</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Permission Notice */}
        {!hasPermission && (
          <div className="text-center text-sm text-muted-foreground">
            <p>Microphone access required for recording and live audio features</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}