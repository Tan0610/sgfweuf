import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Mic, MicOff, Square, Download, Volume2 } from "lucide-react";

interface LiveMicrophoneProps {
  onRecordingComplete?: (audioBlob: Blob) => void;
  className?: string;
}

export default function LiveMicrophone({ onRecordingComplete, className }: LiveMicrophoneProps) {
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
    <Card className={`hover-elevate ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2" data-testid="text-microphone-title">
          <Volume2 className="w-5 h-5 text-primary" />
          Live Microphone
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Record audio with live visualization and captions
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Audio Visualization */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={400}
            height={120}
            className="w-full h-24 bg-card border rounded-lg"
            data-testid="canvas-audio-visualization"
          />
          
          {/* Audio Level Indicator */}
          {(isRecording || isListening) && (
            <div className="absolute top-2 right-2 flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full animate-pulse ${getAudioLevelColor()}`} />
              <Badge variant="secondary" className="text-xs">
                {Math.round(audioLevel)}dB
              </Badge>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          {!isListening && !isRecording && (
            <>
              <Button
                onClick={startListening}
                variant="outline"
                className="gap-2 hover-elevate"
                data-testid="button-start-listening"
              >
                <Mic className="w-4 h-4" />
                Live Listen
              </Button>
              <Button
                onClick={startRecording}
                className="gap-2 hover-elevate bg-red-600 hover:bg-red-700"
                data-testid="button-start-recording"
              >
                <Mic className="w-4 h-4" />
                Start Recording
              </Button>
            </>
          )}

          {isListening && !isRecording && (
            <Button
              onClick={stopListening}
              variant="outline"
              className="gap-2 hover-elevate"
              data-testid="button-stop-listening"
            >
              <MicOff className="w-4 h-4" />
              Stop Listening
            </Button>
          )}

          {isRecording && (
            <>
              <Button
                onClick={stopRecording}
                variant="destructive"
                className="gap-2 hover-elevate"
                data-testid="button-stop-recording"
              >
                <Square className="w-4 h-4" />
                Stop Recording
              </Button>
              <Badge variant="secondary" className="gap-1" data-testid="badge-recording-time">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                {formatTime(recordingTime)}
              </Badge>
            </>
          )}
        </div>

        {/* Live Captions */}
        {(isRecording || isListening) && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-medium">Live Captions</h4>
                <Badge variant="outline" className="text-xs">
                  {liveCaption ? 'Active' : 'Listening...'}
                </Badge>
              </div>
              <div 
                className="min-h-[60px] p-3 bg-muted rounded-lg text-sm"
                data-testid="text-live-caption"
              >
                {liveCaption || (
                  <span className="text-muted-foreground italic">
                    {isRecording || isListening ? 'Speak to see live captions...' : 'Start recording to see captions'}
                  </span>
                )}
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