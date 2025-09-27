import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, ArrowRight } from "lucide-react";

interface Attribute {
  category: string;
  options: string[];
}

const ATTRIBUTES: Attribute[] = [
  {
    category: "Age Range",
    options: ["18-25", "26-35", "36-45", "46-55", "55+"]
  },
  {
    category: "Gender",
    options: ["Male", "Female", "Non-binary"]
  },
  {
    category: "Language",
    options: ["English", "Spanish", "French", "German", "Japanese", "Mandarin"]
  },
  {
    category: "Accent",
    options: ["American", "British", "Australian", "Canadian", "Irish", "Scottish"]
  },
  {
    category: "Voice Type",
    options: ["Deep", "High", "Raspy", "Smooth", "Authoritative", "Friendly"]
  }
];

interface AttributeSelectorProps {
  selectedAttributes: string[];
  onAttributeChange: (attributes: string[]) => void;
  onAttributesConfirmed?: () => void;
  disabled?: boolean;
  className?: string;
}

export default function AttributeSelector({ 
  selectedAttributes, 
  onAttributeChange,
  onAttributesConfirmed,
  disabled = false,
  className 
}: AttributeSelectorProps) {
  const [currentSelections, setCurrentSelections] = useState<Record<string, string>>({});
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
    onAttributeChange([...filteredAttributes, value]);
  };

  const removeAttribute = (attribute: string) => {
    console.log(`Remove attribute: ${attribute}`);
    onAttributeChange(selectedAttributes.filter(attr => attr !== attribute));
    
    // Also remove from current selections
    const category = ATTRIBUTES.find(cat => cat.options.includes(attribute))?.category;
    if (category) {
      setCurrentSelections(prev => {
        const updated = { ...prev };
        delete updated[category];
        return updated;
      });
    }
  };

  const handleConfirmAttributes = () => {
    if (selectedAttributes.length === 0) return;
    console.log("Confirming attributes:", selectedAttributes);
    onAttributesConfirmed?.();
  };

  return (
    <Card className={`hover-elevate relative overflow-hidden ${disabled ? 'opacity-60' : ''} ${className}`}>
      {disabled && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
          <div className="text-center space-y-2">
            <p className="text-sm font-medium">Record Audio First</p>
            <p className="text-xs text-muted-foreground">Complete audio recording to select attributes</p>
          </div>
        </div>
      )}
      
      <CardHeader>
        <CardTitle className="text-lg" data-testid="text-attribute-title">
          Demographic Attributes
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Tag your audio with relevant attributes for better discoverability
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Selected Attributes */}
        {selectedAttributes.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Selected ({selectedAttributes.length})</h4>
            <div className="flex flex-wrap gap-2">
              {selectedAttributes.map((attr) => (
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
                    onClick={() => removeAttribute(attr)}
                    disabled={disabled}
                    data-testid={`button-remove-${attr.toLowerCase().replace(' ', '-')}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Attribute Categories with Dropdowns */}
        {ATTRIBUTES.map((category) => (
          <div key={category.category}>
            <h4 className="text-sm font-medium mb-2">{category.category}</h4>
            <Select
              value={currentSelections[category.category] || ""}
              onValueChange={(value) => handleAttributeSelect(category.category, value)}
              disabled={disabled}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={`Select ${category.category.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {category.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        {/* Confirm Button */}
        {selectedAttributes.length > 0 && !disabled && (
          <div className="pt-4 border-t">
            <Button 
              onClick={handleConfirmAttributes}
              className="w-full gap-2 hover-elevate bg-gradient-to-r from-primary to-chart-1"
              data-testid="button-confirm-attributes"
            >
              Continue with Selected Attributes
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}