import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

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
  className?: string;
}

export default function AttributeSelector({ 
  selectedAttributes, 
  onAttributeChange, 
  className 
}: AttributeSelectorProps) {
  const toggleAttribute = (attribute: string) => {
    console.log(`Toggle attribute: ${attribute}`);
    const isSelected = selectedAttributes.includes(attribute);
    
    if (isSelected) {
      onAttributeChange(selectedAttributes.filter(attr => attr !== attribute));
    } else {
      onAttributeChange([...selectedAttributes, attribute]);
    }
  };

  const removeAttribute = (attribute: string) => {
    console.log(`Remove attribute: ${attribute}`);
    onAttributeChange(selectedAttributes.filter(attr => attr !== attribute));
  };

  return (
    <Card className={`hover-elevate ${className}`}>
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
                    data-testid={`button-remove-${attr.toLowerCase().replace(' ', '-')}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Attribute Categories */}
        {ATTRIBUTES.map((category) => (
          <div key={category.category}>
            <h4 className="text-sm font-medium mb-2">{category.category}</h4>
            <div className="flex flex-wrap gap-2">
              {category.options.map((option) => {
                const isSelected = selectedAttributes.includes(option);
                return (
                  <Button
                    key={option}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleAttribute(option)}
                    className="hover-elevate"
                    data-testid={`button-attribute-${option.toLowerCase().replace(' ', '-')}`}
                  >
                    {option}
                  </Button>
                );
              })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}