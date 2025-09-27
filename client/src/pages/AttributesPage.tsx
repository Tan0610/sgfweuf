import { useState, useMemo, memo, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, ArrowRight, ArrowLeft, Hash } from "lucide-react";
import { formatHashForDisplay } from "@/lib/audioUtils";

interface Attribute {
  category: string;
  options: string[];
}

// Pre-computed static arrays for better performance
const AGE_OPTIONS = Array.from({ length: 101 }, (_, i) => `${i}`); // Ages 0-100
const GENDER_OPTIONS = ["Male", "Female", "Non-Binary", "Prefer not to say"];
const LANGUAGE_OPTIONS = ["English", "Spanish", "French", "German", "Italian", "Portuguese", "Mandarin", "Japanese", "Korean", "Hindi", "Arabic", "Russian"];
const ACCENT_OPTIONS = ["American", "British", "Australian", "Canadian", "Irish", "Scottish", "South African", "Indian", "Other"];

const ATTRIBUTES: Attribute[] = [
  { category: "Age", options: AGE_OPTIONS },
  { category: "Gender", options: GENDER_OPTIONS },
  { category: "Language", options: LANGUAGE_OPTIONS },
  { category: "Accent", options: ACCENT_OPTIONS }
];

// Memoized Select Item component for better performance
const SelectItemMemo = memo(({ option }: { option: string }) => (
  <SelectItem key={option} value={option}>
    {option}
  </SelectItem>
));

// Memoized Badge component for selected attributes
const SelectedAttributeBadge = memo(({ 
  attr, 
  onRemove 
}: { 
  attr: string; 
  onRemove: (attr: string) => void; 
}) => (
  <Badge 
    key={attr} 
    variant="default" 
    className="gap-1 hover-elevate"
    data-testid={`badge-selected-${attr.toLowerCase().replace(' ', '-')}`}
  >
    {attr}
    <Button
      variant="ghost"
      size="sm"
      className="w-4 h-4 p-0 hover:bg-transparent"
      onClick={() => onRemove(attr)}
      data-testid={`button-remove-${attr.toLowerCase().replace(' ', '-')}`}
    >
      <X className="w-3 h-3" />
    </Button>
  </Badge>
));

export default function AttributesPage() {
  const [, setLocation] = useLocation();
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([]);
  const [currentSelections, setCurrentSelections] = useState<Record<string, string>>({});
  const [audioHash, setAudioHash] = useState<string | null>(null);

  // Load audio hash from session storage
  useEffect(() => {
    const storedHash = sessionStorage.getItem('audioHash');
    if (storedHash) {
      setAudioHash(storedHash);
    }
  }, []);

  // Memoize the filtered attributes calculation for better performance
  const memoizedAttributeLookup = useMemo(() => {
    const lookup = new Map<string, string>();
    ATTRIBUTES.forEach(cat => {
      cat.options.forEach(option => {
        lookup.set(option, cat.category);
      });
    });
    return lookup;
  }, []);

  const handleAttributeSelect = (category: string, value: string) => {
    console.log(`Selected ${category}: ${value}`);
    setCurrentSelections(prev => ({ ...prev, [category]: value }));
    
    // Update the selected attributes array
    const updatedAttributes = [...selectedAttributes];
    // Remove any existing attribute from this category
    const filteredAttributes = updatedAttributes.filter(attr => 
      !ATTRIBUTES.find(cat => cat.category === category)?.options.includes(attr)
    );
    // Add the new selection
    setSelectedAttributes([...filteredAttributes, value]);
  };

  const removeAttribute = (attribute: string) => {
    console.log(`Remove attribute: ${attribute}`);
    setSelectedAttributes(prev => prev.filter(attr => attr !== attribute));
    
    // Also remove from current selections using the memoized lookup
    const category = memoizedAttributeLookup.get(attribute);
    if (category) {
      setCurrentSelections(prev => {
        const updated = { ...prev };
        delete updated[category];
        return updated;
      });
    }
  };

  const handleContinue = () => {
    if (selectedAttributes.length === 0) return;
    console.log("Proceeding with attributes:", selectedAttributes);
    // Navigate back to seller dashboard with tokenization (using hash to trigger)
    setLocation("/?tokenize=true");
  };

  const handleBack = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/80 p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary via-chart-1 to-chart-2 bg-clip-text text-transparent">
            Demographic Attributes
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tag your audio with relevant attributes for better discoverability and value in the marketplace
          </p>
        </div>

        {/* Attributes Selection */}
        <Card className="hover-elevate relative overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl text-center" data-testid="text-attribute-title">
              Select Your Audio Characteristics
            </CardTitle>
            {/* Audio Hash Display */}
            {audioHash && (
              <div className="bg-muted/30 p-3 rounded-lg mt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Hash className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Audio Verification Hash</span>
                </div>
                <p className="text-xs font-mono text-muted-foreground break-all" data-testid="text-attributes-hash">
                  {audioHash}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  This hash verifies the integrity of your uploaded audio
                </p>
              </div>
            )}
          </CardHeader>
          
          <CardContent className="space-y-8">
            {/* Selected Attributes */}
            {selectedAttributes.length > 0 && (
              <div className="bg-muted/30 p-4 rounded-lg">
                <h4 className="text-sm font-medium mb-3">Selected Attributes ({selectedAttributes.length})</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedAttributes.map((attr) => (
                    <SelectedAttributeBadge 
                      key={attr}
                      attr={attr}
                      onRemove={removeAttribute}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Attribute Categories Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {ATTRIBUTES.map((category) => (
                <div key={category.category} className="space-y-3">
                  <h4 className="text-sm font-medium text-foreground">{category.category}</h4>
                  <Select
                    value={currentSelections[category.category] || ""}
                    onValueChange={(value) => handleAttributeSelect(category.category, value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={`Select ${category.category.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {category.options.map((option) => (
                        <SelectItemMemo key={option} option={option} />
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
              <Button 
                variant="outline"
                onClick={handleBack}
                className="flex-1 gap-2 hover-elevate"
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Upload
              </Button>
              
              <Button 
                onClick={handleContinue}
                disabled={selectedAttributes.length === 0}
                className="flex-1 gap-2 hover-elevate bg-gradient-to-r from-primary to-chart-1 disabled:opacity-50"
                data-testid="button-continue-tokenize"
              >
                Continue to Tokenization
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}