import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Mic, MicOff, Square, Volume2, Radio, Languages, Globe, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { generateAudioHash, formatHashForDisplay } from "@/lib/audioUtils";

interface LiveMicrophoneProps {
  onRecordingComplete?: (audioBlob: Blob, hash?: string) => void;
  className?: string;
  disabled?: boolean;
}

interface CaptionSegment {
  originalText: string;
  translatedText: string;
  timestamp: number;
  confidence: number;
  language: string;
  isInterim: boolean;
}

interface AudioVisualizationData {
  level: number;
  frequency: number;
  index: number;
}

export default function LiveMicrophone({ onRecordingComplete, className, disabled = false }: LiveMicrophoneProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasPermission, setHasPermission] = useState(false);
  const [currentCaption, setCurrentCaption] = useState<CaptionSegment | null>(null);
  const [recentCaptions, setRecentCaptions] = useState<CaptionSegment[]>([]);
  const [detectedLanguage, setDetectedLanguage] = useState<string>('en-US');
  const [audioVisualizationData, setAudioVisualizationData] = useState<AudioVisualizationData[]>([]);
  const [containerDimensions, setContainerDimensions] = useState({ width: 400, height: 200 });
  const [recordedAudioHash, setRecordedAudioHash] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>();
  const timerRef = useRef<NodeJS.Timeout>();

  // Supported languages for multilingual recognition
  const supportedLanguages = [
    { code: 'hi-IN', name: 'Hindi', flag: '🇮🇳' },
    { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
    { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
    { code: 'es-ES', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr-FR', name: 'French', flag: '🇫🇷' },
    { code: 'de-DE', name: 'German', flag: '🇩🇪' },
    { code: 'it-IT', name: 'Italian', flag: '🇮🇹' },
    { code: 'pt-BR', name: 'Portuguese', flag: '🇧🇷' },
    { code: 'ja-JP', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko-KR', name: 'Korean', flag: '🇰🇷' },
    { code: 'zh-CN', name: 'Chinese', flag: '🇨🇳' },
    { code: 'ar-SA', name: 'Arabic', flag: '🇸🇦' },
    { code: 'ru-RU', name: 'Russian', flag: '🇷🇺' },
  ];

  // Enhanced translation function (mock implementation)
  const translateToEnglish = useCallback(async (text: string, detectedLang: string): Promise<string> => {
    // In production, use Google Translate API or similar service
    if (detectedLang === 'en-US' || detectedLang === 'en-GB') {
      return text;
    }

    // Mock translations for demo - in production, integrate with translation API
    const translations: Record<string, Record<string, string>> = {
      'hi-IN': {
        'नमस्ते': 'Hello',
        'कैसे हैं': 'How are you',
        'मैं ठीक हूं': 'I am fine',
        'धन्यवाद': 'Thank you',
        'अलविदा': 'Goodbye'
      },
      'es-ES': {
        'hola': 'hello',
        'gracias': 'thank you',
        'adiós': 'goodbye'
      },
      'fr-FR': {
        'bonjour': 'hello',
        'merci': 'thank you',
        'au revoir': 'goodbye'
      }
    };

    // Simple word-by-word translation for demo
    if (translations[detectedLang]) {
      let translatedText = text;
      Object.entries(translations[detectedLang]).forEach(([original, translated]) => {
        translatedText = translatedText.replace(new RegExp(original, 'gi'), translated);
      });
      return `[${detectedLang.split('-')[0].toUpperCase()}→EN] ${translatedText}`;
    }

    return `[${detectedLang.split('-')[0].toUpperCase()}→EN] ${text}`;
  }, []);

  // Initialize enhanced speech recognition with language cycling
  const initializeSpeechRecognition = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('Speech recognition not supported in this browser');
      return null;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();

    // Enhanced configuration for multilingual support
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;
    recognition.lang = detectedLanguage;

    recognition.onstart = () => {
      console.log(`Speech recognition started with language: ${detectedLanguage}`);
      setIsListening(true);
    };

    recognition.onresult = async (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        const confidence = result[0].confidence || 0.5;
        const isInterim = !result.isFinal;

        // Translate to English
        const translatedText = await translateToEnglish(transcript, recognition.lang);

        const captionSegment: CaptionSegment = {
          originalText: transcript,
          translatedText,
          timestamp: Date.now(),
          confidence,
          language: recognition.lang,
          isInterim
        };

        if (isInterim) {
          setCurrentCaption(captionSegment);
        } else {
          setCurrentCaption(null);
          setRecentCaptions(prev => [...prev.slice(-3), captionSegment]);
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.log('Speech recognition error:', event.error);
      
      // Try switching to next language on certain errors
      if (event.error === 'no-speech' || event.error === 'language-not-supported') {
        const currentIndex = supportedLanguages.findIndex(lang => lang.code === recognition.lang);
        const nextIndex = (currentIndex + 1) % supportedLanguages.length;
        const nextLang = supportedLanguages[nextIndex];
        
        setDetectedLanguage(nextLang.code);
        console.log(`Switching to language: ${nextLang.name} (${nextLang.code})`);
        
        // Restart with new language
        setTimeout(() => {
          if (recognitionRef.current && (isRecording || isListening)) {
            recognition.lang = nextLang.code;
            try {
              recognition.start();
            } catch (e) {
              console.log('Error restarting recognition with new language:', e);
            }
          }
        }, 500);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      // Auto-restart if still recording or listening
      if ((isRecording || isListening) && recognitionRef.current) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch (error) {
            console.log('Error restarting recognition:', error);
          }
        }, 100);
      }
    };

    return recognition;
  }, [detectedLanguage, isRecording, isListening, translateToEnglish]);

  // Apple-style audio visualization with dynamic sizing
  const updateAudioVisualization = useCallback(() => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const animate = () => {
      if (!isRecording && !isListening) return;

      analyser.getByteFrequencyData(dataArray);

      // Calculate average audio level
      const average = dataArray.reduce((sum, value) => sum + value, 0) / bufferLength;
      const normalizedLevel = average / 255;
      setAudioLevel(average);

      // Create Apple-style visualization bars (32 bars)
      const barCount = 32;
      const step = Math.floor(bufferLength / barCount);
      const newVisualizationData: AudioVisualizationData[] = [];

      for (let i = 0; i < barCount; i++) {
        const start = i * step;
        const end = start + step;
        const slice = dataArray.slice(start, end);
        const avg = slice.reduce((sum, val) => sum + val, 0) / slice.length;

        newVisualizationData.push({
          level: avg / 255,
          frequency: i * (22050 / barCount),
          index: i
        });
      }

      setAudioVisualizationData(newVisualizationData);

      // Dynamic container sizing based on audio level
      const baseWidth = 400;
      const baseHeight = 200;
      const sizeMultiplier = 1 + (normalizedLevel * 0.4); // Up to 40% size increase

      setContainerDimensions({
        width: Math.min(baseWidth * sizeMultiplier, 600),
        height: Math.min(baseHeight * sizeMultiplier, 280)
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
  }, [isRecording, isListening]);

  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100,
          channelCount: 1
        } 
      });
      
      streamRef.current = stream;
      setHasPermission(true);

      // Setup enhanced audio context for visualization
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      
      // Enhanced analyzer settings for better visualization
      analyserRef.current.fftSize = 1024;
      analyserRef.current.smoothingTimeConstant = 0.8;
      analyserRef.current.minDecibels = -90;
      analyserRef.current.maxDecibels = -10;
      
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
    updateAudioVisualization();

    // Initialize and start speech recognition
    const recognition = initializeSpeechRecognition();
    if (recognition) {
      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (error) {
        console.log('Speech recognition already started or error:', error);
      }
    }
  };

  const stopListening = () => {
    console.log('Stopping live audio listening');
    setIsListening(false);
    setCurrentCaption(null);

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
    updateAudioVisualization();

    // Start timer
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);

    // Setup media recorder
    mediaRecorderRef.current = new MediaRecorder(stream, {
      mimeType: 'audio/webm;codecs=opus'
    });
    const chunks: BlobPart[] = [];

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = async () => {
      const audioBlob = new Blob(chunks, { type: 'audio/webm' });
      console.log('Audio recorded:', audioBlob.size, 'bytes');
      
      // Generate hash for recorded audio
      const hash = await generateAudioHash(audioBlob);
      setRecordedAudioHash(hash);
      console.log('Audio hash generated:', formatHashForDisplay(hash));
      
      onRecordingComplete?.(audioBlob, hash);
    };

    mediaRecorderRef.current.start(1000);

    // Start speech recognition for captions
    const recognition = initializeSpeechRecognition();
    if (recognition) {
      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (error) {
        console.log('Speech recognition already started or error:', error);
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

  const getCurrentLanguageInfo = () => {
    return supportedLanguages.find(lang => lang.code === detectedLanguage) || supportedLanguages[0];
  };

  useEffect(() => {
    return () => {
      stopListening();
      stopRecording();
    };
  }, []);

  return (
    <Card 
      className={cn(
        "hover-elevate overflow-hidden relative transition-all duration-500 ease-out",
        className
      )}
      style={{
        width: `${containerDimensions.width}px`,
        height: `${containerDimensions.height}px`,
        minWidth: '400px',
        minHeight: '200px'
      }}
    >
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-chart-1/5 to-chart-2/5 opacity-50" />
      <div className={`absolute inset-0 transition-opacity duration-500 ${(isRecording || isListening) ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-blue-500/10 to-purple-500/10 animate-pulse" />
      </div>
      
      <CardHeader className="relative z-10 pb-4">
        <CardTitle className="flex items-center justify-between" data-testid="text-microphone-title">
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg transition-all duration-300",
              isRecording ? 'bg-red-500/20 animate-pulse' : 
              isListening ? 'bg-blue-500/20 animate-pulse' : 
              'bg-primary/20'
            )}>
              <Volume2 className={cn(
                "w-5 h-5 transition-colors duration-300",
                isRecording ? 'text-red-500' : 
                isListening ? 'text-blue-500' : 
                'text-primary'
              )} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">AI Live Microphone</h3>
              <p className="text-sm text-muted-foreground">
                Multilingual capture with real-time translation
              </p>
            </div>
          </div>
          
          {(isRecording || isListening) && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1 bg-background/50">
                <Languages className="w-3 h-3" />
                {getCurrentLanguageInfo().flag} {getCurrentLanguageInfo().name.split(' ')[0]}
              </Badge>
              <div className={cn(
                "w-3 h-3 rounded-full animate-pulse",
                isRecording ? 'bg-red-500' : 'bg-blue-500'
              )} />
            </div>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4 relative z-10 pb-6">
        {/* Apple-style Audio Visualization */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-chart-1/20 via-chart-2/20 to-primary/20 rounded-xl blur-sm opacity-50 group-hover:opacity-75 transition-opacity duration-300" />
          <div className="relative bg-gradient-to-br from-background/95 to-card/95 backdrop-blur-sm border-2 border-primary/20 rounded-xl p-4 shadow-lg">
            
            {/* Apple-style bars visualization */}
            <div className="flex items-end justify-center space-x-1 h-24 mb-4">
              {audioVisualizationData.map((data, index) => {
                const height = Math.max(4, data.level * 80); // Min 4px, max 80px
                const opacity = 0.4 + (data.level * 0.6);
                const delay = index * 50; // Staggered animation
                
                return (
                  <div
                    key={index}
                    className={cn(
                      "rounded-full transition-all duration-150 ease-out",
                      isRecording || isListening 
                        ? "bg-gradient-to-t from-primary/60 via-primary to-primary/80" 
                        : "bg-muted/40"
                    )}
                    style={{
                      width: '3px',
                      height: `${height}px`,
                      opacity: (isRecording || isListening) ? opacity : 0.3,
                      transform: `scaleY(${(isRecording || isListening) ? 1 + (data.level * 0.3) : 0.4})`,
                      animationDelay: `${delay}ms`
                    }}
                  />
                );
              })}
            </div>
            
            {/* Audio Level Meter */}
            {(isRecording || isListening) && (
              <div className="absolute top-2 right-2 space-y-2">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1">
                  <div className={cn("w-2 h-2 rounded-full animate-pulse", getAudioLevelColor())} />
                  <span className="text-xs font-mono">{Math.round(audioLevel)}dB</span>
                </div>
                <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full transition-all duration-150", getAudioLevelColor())}
                    style={{ width: `${Math.min((audioLevel / 150) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
            
            {/* Placeholder when not active */}
            {!(isRecording || isListening) && (
              <div className="absolute inset-4 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Globe className="w-8 h-8 text-muted-foreground mx-auto opacity-50" />
                  <p className="text-sm text-muted-foreground">
                    {disabled ? "Complete identity verification to record audio" : "Start recording to see Apple-style waveform"}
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
          
          {/* Audio Hash Display */}
          {recordedAudioHash && !isRecording && (
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Hash className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Audio Verification Hash</span>
              </div>
              <p className="text-xs font-mono text-muted-foreground break-all" data-testid="text-recorded-hash">
                {recordedAudioHash}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                This hash verifies the integrity of your recorded audio
              </p>
            </div>
          )}
          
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

        {/* Enhanced Multilingual Live Captions */}
        {(isRecording || isListening) && (
          <>
            <Separator className="my-4" />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <Languages className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">AI Live Captions</h4>
                    <p className="text-xs text-muted-foreground">Multilingual → English translation</p>
                  </div>
                </div>
                <Badge 
                  variant={currentCaption ? "default" : "outline"} 
                  className={cn(
                    "transition-all duration-300 gap-1",
                    currentCaption && 'animate-pulse'
                  )}
                >
                  <Globe className="w-3 h-3" />
                  {currentCaption ? 'Translating...' : 'Listening...'}
                </Badge>
              </div>
              
              {/* Current interim caption */}
              {currentCaption && (
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-chart-1/10 to-chart-2/10 rounded-lg blur-sm opacity-50" />
                  <div className="relative p-3 bg-gradient-to-br from-background/95 to-card/95 backdrop-blur-sm border border-primary/20 rounded-lg">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {getCurrentLanguageInfo().flag} {getCurrentLanguageInfo().name}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">Live</Badge>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed" data-testid="text-live-caption">
                      {currentCaption.translatedText}
                      <span className="inline-block w-2 h-4 bg-primary/60 ml-1 animate-pulse" />
                    </p>
                  </div>
                </div>
              )}
              
              {/* Recent final captions */}
              {recentCaptions.length > 0 && (
                <div className="space-y-2 max-h-24 overflow-y-auto">
                  {recentCaptions.slice(-2).map((caption, index) => (
                    <div key={`${caption.timestamp}-${index}`} className="relative group">
                      <div className="p-2 bg-muted/50 rounded border text-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-muted-foreground">
                            {supportedLanguages.find(l => l.code === caption.language)?.flag || '🌐'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(caption.timestamp).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed">
                          {caption.translatedText}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Listening placeholder */}
              {!currentCaption && recentCaptions.length === 0 && (
                <div className="flex items-center justify-center h-16 border border-dashed border-muted rounded-lg">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="italic text-sm">Speak in any language to see live captions...</span>
                  </div>
                </div>
              )}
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