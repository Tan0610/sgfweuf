import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileAudio, Lock, CheckCircle, Hash } from "lucide-react";
import { generateAudioHash, formatHashForDisplay } from "@/lib/audioUtils";

interface UploadedFile {
  name: string;
  size: string;
  encrypted: boolean;
  hash?: string;
}

interface AudioUploadZoneProps {
  className?: string;
  onFileUploaded?: () => void;
}

export default function AudioUploadZone({ className, onFileUploaded }: AudioUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFiles = async (files: File[]) => {
    console.log("Files uploaded:", files.map(f => f.name));
    setIsUploading(true);
    
    // Generate hashes for all files
    const newFiles: UploadedFile[] = [];
    for (const file of files) {
      const hash = await generateAudioHash(file);
      newFiles.push({
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        encrypted: false,
        hash
      });
    }
    
    // Simulate upload process
    setTimeout(() => {
      setUploadedFiles(prev => [...prev, ...newFiles]);
      setIsUploading(false);
      
      // Simulate encryption
      setTimeout(() => {
        setUploadedFiles(prev => 
          prev.map(file => ({ ...file, encrypted: true }))
        );
        
        // Call the callback after files are processed
        if (newFiles.length > 0) {
          onFileUploaded?.();
        }
      }, 2000);
    }, 1500);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Card 
        className={`relative overflow-hidden transition-all duration-300 hover-elevate group ${
          isDragging 
            ? "border-2 border-primary bg-gradient-to-br from-primary/10 via-chart-1/5 to-chart-2/10 scale-[1.02] shadow-2xl shadow-primary/20" 
            : "border-2 border-dashed border-muted hover:border-primary/50 hover:bg-gradient-to-br hover:from-primary/5 hover:to-chart-1/5"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Animated background */}
        <div className={`absolute inset-0 bg-gradient-to-r from-primary/5 via-chart-1/5 to-chart-2/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${isDragging ? 'opacity-100 animate-pulse' : ''}`} />
        
        <CardContent className="relative z-10 p-12 text-center">
          <div className="flex flex-col items-center gap-6">
            {/* Enhanced Upload Icon */}
            <div className={`relative transition-all duration-300 ${
              isDragging ? 'scale-110' : 'group-hover:scale-105'
            }`}>
              <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-chart-1/20 flex items-center justify-center transition-all duration-300 ${
                isDragging ? 'animate-bounce' : ''
              }`}>
                <Upload className={`w-10 h-10 text-primary transition-all duration-300 ${
                  isDragging ? 'animate-pulse' : ''
                }`} />
              </div>
              
              {/* Floating dots animation */}
              {isDragging && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="absolute w-2 h-2 bg-primary rounded-full animate-ping" style={{ top: '20%', left: '20%' }} />
                  <div className="absolute w-1.5 h-1.5 bg-chart-1 rounded-full animate-ping" style={{ top: '30%', right: '25%', animationDelay: '0.2s' }} />
                  <div className="absolute w-1 h-1 bg-chart-2 rounded-full animate-ping" style={{ bottom: '25%', left: '30%', animationDelay: '0.4s' }} />
                </div>
              )}
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold mb-2" data-testid="text-upload-title">
                  {isDragging ? "Drop your files here!" : "Upload Audio Files"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {isDragging 
                    ? "Release to upload your audio files" 
                    : "Drag and drop your audio files or click to browse"
                  }
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <Badge variant="outline" className="gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    MP3
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    WAV
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <span className="w-2 h-2 bg-purple-500 rounded-full" />
                    M4A
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Maximum file size: 50MB each
                </p>
              </div>
            </div>
            
            <Button 
              onClick={handleFileSelect}
              disabled={isUploading}
              size="lg"
              className={`hover-elevate transition-all duration-300 ${
                isUploading 
                  ? "bg-gradient-to-r from-blue-600 to-blue-700 animate-pulse" 
                  : "bg-gradient-to-r from-primary to-chart-1 hover:from-primary/90 hover:to-chart-1/90 shadow-lg hover:shadow-primary/25"
              }`}
              data-testid="button-select-files"
            >
              {isUploading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Uploading...
                </div>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  Select Files
                </>
              )}
            </Button>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="audio/*"
            className="hidden"
            onChange={(e) => handleFiles(Array.from(e.target.files || []))}
          />
        </CardContent>
      </Card>

      {/* Enhanced Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-semibold flex items-center gap-2">
              <FileAudio className="w-5 h-5 text-primary" />
              Uploaded Files
            </h4>
            <Badge variant="secondary" className="text-sm">
              {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          
          <div className="grid gap-3">
            {uploadedFiles.map((file, index) => (
              <Card key={index} className="hover-elevate group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-chart-1/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <CardContent className="relative p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`p-2 rounded-lg transition-all duration-300 ${
                        file.encrypted ? 'bg-green-500/20' : 'bg-blue-500/20 animate-pulse'
                      }`}>
                        <FileAudio className={`w-5 h-5 ${
                          file.encrypted ? 'text-green-600' : 'text-blue-600'
                        }`} />
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <p className="font-medium truncate" data-testid={`text-file-name-${index}`}>
                          {file.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-muted-foreground">
                            {file.size}
                          </p>
                          <span className="text-xs text-muted-foreground">•</span>
                          <p className="text-xs text-muted-foreground">
                            Ready for tokenization
                          </p>
                        </div>
                        {file.hash && (
                          <div className="flex items-center gap-2 mt-2 p-2 bg-muted/30 rounded-md">
                            <Hash className="w-3 h-3 text-muted-foreground" />
                            <p className="text-xs font-mono text-muted-foreground" data-testid={`text-hash-${index}`}>
                              {formatHashForDisplay(file.hash)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {file.encrypted ? (
                        <Badge variant="default" className="gap-2 bg-green-600 hover:bg-green-700" data-testid={`badge-encrypted-${index}`}>
                          <CheckCircle className="w-3 h-3" />
                          Encrypted
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-2 border-blue-500/50 text-blue-600 animate-pulse" data-testid={`badge-encrypting-${index}`}>
                          <div className="w-3 h-3 border border-blue-500 border-t-transparent rounded-full animate-spin" />
                          Encrypting...
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  {/* Progress bar for encryption */}
                  {!file.encrypted && (
                    <div className="mt-3">
                      <div className="w-full h-1.5 bg-blue-100 dark:bg-blue-900/20 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-pulse" style={{ width: '70%' }} />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}