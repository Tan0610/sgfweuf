import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileAudio, Lock, CheckCircle } from "lucide-react";

interface UploadedFile {
  name: string;
  size: string;
  encrypted: boolean;
}

interface AudioUploadZoneProps {
  className?: string;
}

export default function AudioUploadZone({ className }: AudioUploadZoneProps) {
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

  const handleFiles = (files: File[]) => {
    console.log("Files uploaded:", files.map(f => f.name));
    setIsUploading(true);
    
    // Simulate upload and encryption process
    setTimeout(() => {
      const newFiles: UploadedFile[] = files.map(file => ({
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        encrypted: false
      }));
      
      setUploadedFiles(prev => [...prev, ...newFiles]);
      setIsUploading(false);
      
      // Simulate encryption
      setTimeout(() => {
        setUploadedFiles(prev => 
          prev.map(file => ({ ...file, encrypted: true }))
        );
      }, 2000);
    }, 1500);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <Card 
        className={`transition-all duration-200 hover-elevate ${
          isDragging ? "border-primary bg-primary/5" : "border-dashed border-muted"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            
            <div>
              <h3 className="font-medium mb-2" data-testid="text-upload-title">
                Upload Audio Files
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Drag and drop your audio files or click to browse
              </p>
              <p className="text-xs text-muted-foreground">
                Supports MP3, WAV, M4A (Max 50MB each)
              </p>
            </div>
            
            <Button 
              onClick={handleFileSelect}
              disabled={isUploading}
              className="hover-elevate"
              data-testid="button-select-files"
            >
              {isUploading ? "Uploading..." : "Select Files"}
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

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">
            Uploaded Files ({uploadedFiles.length})
          </h4>
          
          {uploadedFiles.map((file, index) => (
            <Card key={index} className="hover-elevate">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileAudio className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium" data-testid={`text-file-name-${index}`}>
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {file.size}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {file.encrypted ? (
                      <Badge variant="secondary" className="gap-1" data-testid={`badge-encrypted-${index}`}>
                        <CheckCircle className="w-3 h-3" />
                        Encrypted
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1" data-testid={`badge-encrypting-${index}`}>
                        <Lock className="w-3 h-3" />
                        Encrypting...
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}