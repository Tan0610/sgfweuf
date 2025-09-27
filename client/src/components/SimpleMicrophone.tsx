import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Square, Volume2, Hash, AlertCircle, Languages } from "lucide-react";
import { cn } from "@/lib/utils";
import { generateAudioHash, formatHashForDisplay } from "@/lib/audioUtils";

interface SimpleMicrophoneProps {
  onRecordingComplete?: (audioBlob: Blob, hash?: string) => void;
  className?: string;
  disabled?: boolean;
}

export default function SimpleMicrophone({ onRecordingComplete, className, disabled = false }: SimpleMicrophoneProps) {
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasPermission, setHasPermission] = useState(false);
  const [visualData, setVisualData] = useState<number[]>(new Array(32).fill(0));
  const [recordedAudioHash, setRecordedAudioHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentCaption, setCurrentCaption] = useState<string>('');
  const [finalCaption, setFinalCaption] = useState<string>('');
  const [isCaptionSupported, setIsCaptionSupported] = useState(false);
  const [captionError, setCaptionError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);
  const shouldRecognizeRef = useRef<boolean>(false);
  const animationRef = useRef<number>();
  const timerRef = useRef<number | undefined>();
  const recordedChunksRef = useRef<Blob[]>([]);

  // Initialize speech recognition
  const initializeSpeechRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsCaptionSupported(false);
      return;
    }

    setIsCaptionSupported(true);
    const recognition = new SpeechRecognition();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      setCurrentCaption(interimTranscript);
      if (finalTranscript) {
        setFinalCaption(prev => prev + finalTranscript);
      }
      setCaptionError(null); // Clear any previous caption errors
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      // Only show non-benign errors in caption section
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setCaptionError('Recognition error: ' + event.error);
      }
    };

    recognition.onend = () => {
      // Restart recognition if still should be recognizing
      if (shouldRecognizeRef.current && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.log('Failed to restart recognition:', e);
        }
      }
    };

    recognitionRef.current = recognition;
  }, []);

  // Initialize audio context and analyzer for visualization
  const initializeAudio = useCallback(async () => {
    try {
      setError(null);
      
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      streamRef.current = stream;
      setHasPermission(true);

      // Create audio context for visualization
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64; // This gives us 32 frequency bins
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      // Initialize speech recognition
      initializeSpeechRecognition();

      setIsListening(true);
      shouldRecognizeRef.current = true;

      // Start speech recognition if supported
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.log('Speech recognition already started or not supported');
        }
      }

    } catch (err) {
      console.error('Error accessing microphone:', err);
      setError('Unable to access microphone. Please check permissions.');
      setHasPermission(false);
    }
  }, [initializeSpeechRecognition]);

  // Visualization loop
  const startVisualization = useCallback(() => {
    const updateVisualization = () => {
      if (!analyserRef.current) return;

      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);

      // Convert to normalized values for visualization
      const normalizedData = Array.from(dataArray).map(value => value / 255);
      setVisualData(normalizedData);

      if (isListening) {
        animationRef.current = requestAnimationFrame(updateVisualization);
      }
    };

    updateVisualization();
  }, [isListening]);

  // Start recording
  const startRecording = useCallback(() => {
    if (!streamRef.current || !hasPermission) return;

    try {
      recordedChunksRef.current = [];
      
      // Try different MIME types for cross-browser compatibility
      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/wav'
      ];
      
      let selectedMimeType = '';
      for (const mimeType of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
          selectedMimeType = mimeType;
          break;
        }
      }

      if (!selectedMimeType) {
        throw new Error('No supported audio format found');
      }

      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: selectedMimeType
      });

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(recordedChunksRef.current, { type: selectedMimeType });
        
        // Generate hash for the recorded audio
        try {
          const hash = await generateAudioHash(audioBlob);
          setRecordedAudioHash(hash);
          
          // Store hash in session storage for attributes page
          sessionStorage.setItem('audioHash', hash);
          
          onRecordingComplete?.(audioBlob, hash);
        } catch (error) {
          console.error('Error generating hash:', error);
          onRecordingComplete?.(audioBlob);
        }
      };

      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Unable to start recording');
    }
  }, [hasPermission, onRecordingComplete]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = undefined;
    }
  }, [isRecording]);

  // Stop listening (turn off microphone)
  const stopListening = useCallback(() => {
    // Stop recording if active
    if (isRecording) {
      stopRecording();
    }

    // Stop speech recognition
    shouldRecognizeRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    // Stop visualization
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    // Stop audio stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setIsListening(false);
    setHasPermission(false);
    setVisualData(new Array(32).fill(0));
    setCurrentCaption('');
    setFinalCaption('');
    setCaptionError(null);
  }, [isRecording, stopRecording]);

  // Format recording time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  // Update visualization when listening state changes
  useEffect(() => {
    if (isListening && analyserRef.current) {
      startVisualization();
    }
  }, [isListening, startVisualization]);

  return (
    <Card className={cn("hover-elevate", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-chart-1/20 rounded-lg flex items-center justify-center">
            {isListening ? (
              <Volume2 className="w-5 h-5 text-primary" />
            ) : (
              <Mic className="w-5 h-5 text-primary" />
            )}
          </div>
          Live Microphone
          {isRecording && (
            <Badge variant="destructive" className="gap-1 animate-pulse">
              <div className="w-2 h-2 bg-red-500 rounded-full" />
              Recording
            </Badge>
          )}
          {disabled && (
            <Badge variant="outline" className="gap-1">
              <AlertCircle className="w-3 h-3" />
              Verification Required
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Audio Visualization */}
        <div className="bg-gradient-to-br from-background to-muted/50 rounded-xl p-6">
          <div className="flex items-end justify-center gap-1 h-32">
            {visualData.map((value, index) => (
              <div
                key={index}
                className="bg-gradient-to-t from-primary to-chart-1 rounded-sm transition-all duration-75 ease-out"
                style={{
                  width: '6px',
                  height: `${Math.max(4, value * 120)}px`,
                  opacity: isListening ? 0.8 + (value * 0.2) : 0.3
                }}
              />
            ))}
          </div>
          
          <div className="text-center mt-4">
            {isRecording ? (
              <p className="text-sm text-muted-foreground">
                Recording: {formatTime(recordingTime)}
              </p>
            ) : isListening ? (
              <p className="text-sm text-muted-foreground">
                Microphone active - speak to see audio levels
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Click start to begin audio visualization
              </p>
            )}
          </div>
        </div>

        {/* Live Captions */}
        {isListening && (
          <div className="bg-gradient-to-br from-muted/50 to-background rounded-xl p-4 border">
            <div className="flex items-center gap-2 mb-3">
              <Languages className="w-4 h-4 text-primary" />
              <h4 className="text-sm font-medium">Live Captions</h4>
              {!isCaptionSupported && (
                <Badge variant="outline" className="text-xs">
                  Not supported in this browser
                </Badge>
              )}
            </div>
            
            {isCaptionSupported ? (
              <div className="space-y-2">
                {/* Caption error */}
                {captionError && (
                  <div className="p-2 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded text-xs text-orange-700 dark:text-orange-300">
                    {captionError}
                  </div>
                )}
                
                {/* Final transcript */}
                {finalCaption && (
                  <p className="text-sm text-foreground leading-relaxed">
                    {finalCaption}
                  </p>
                )}
                
                {/* Current interim transcript */}
                {currentCaption && (
                  <p className="text-sm text-muted-foreground italic leading-relaxed">
                    {currentCaption}
                    <span className="animate-pulse">|</span>
                  </p>
                )}
                
                {/* Placeholder when no speech */}
                {!finalCaption && !currentCaption && !captionError && (
                  <p className="text-sm text-muted-foreground">
                    Start speaking to see live captions...
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Live captions require a browser with Web Speech API support (Chrome, Edge, Safari).
              </p>
            )}
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-3 justify-center">
          {!isListening ? (
            <Button
              onClick={initializeAudio}
              disabled={disabled}
              size="lg"
              className="gap-2 hover-elevate bg-gradient-to-r from-primary to-chart-1"
              data-testid="button-start-microphone"
            >
              <Mic className="w-5 h-5" />
              Start Microphone
            </Button>
          ) : (
            <>
              <Button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={disabled}
                size="lg"
                variant={isRecording ? "destructive" : "default"}
                className="gap-2 hover-elevate"
                data-testid={isRecording ? "button-stop-recording" : "button-start-recording"}
              >
                {isRecording ? (
                  <>
                    <Square className="w-5 h-5" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5" />
                    Record
                  </>
                )}
              </Button>
              
              <Button
                onClick={stopListening}
                variant="outline"
                size="lg"
                className="gap-2 hover-elevate"
                data-testid="button-stop-microphone"
              >
                <MicOff className="w-5 h-5" />
                Stop
              </Button>
            </>
          )}
        </div>

        {/* Hash Display */}
        {recordedAudioHash && (
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Hash className="w-4 h-4 text-muted-foreground mt-1" />
              <div className="flex-1">
                <h4 className="text-sm font-medium mb-1">Audio Hash</h4>
                <p className="text-xs font-mono text-muted-foreground break-all">
                  {formatHashForDisplay(recordedAudioHash)}
                </p>
              </div>
            </div>
          </div>
        )}

        {disabled && (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Complete identity verification to use microphone features
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}