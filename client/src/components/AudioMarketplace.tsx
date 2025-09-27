import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Play, ShoppingCart, Star } from "lucide-react";
import AudioWaveform from "./AudioWaveform";

interface AudioToken {
  id: string;
  name: string;
  creator: string;
  price: string;
  attributes: string[];
  duration: string;
  rating: number;
  downloads: number;
}

// Mock data for demo
const AUDIO_TOKENS: AudioToken[] = [
  {
    id: "1",
    name: "Professional Voiceover",
    creator: "VoiceArtist123",
    price: "0.5 FLOW",
    attributes: ["Male", "25-35", "American", "Professional"],
    duration: "2:30",
    rating: 4.8,
    downloads: 127
  },
  {
    id: "2", 
    name: "British Accent Sample",
    creator: "LondonVoices",
    price: "0.3 FLOW",
    attributes: ["Female", "30-40", "British", "Friendly"],
    duration: "1:45",
    rating: 4.9,
    downloads: 89
  },
  {
    id: "3",
    name: "Podcast Intro Voice",
    creator: "MediaPro",
    price: "0.8 FLOW", 
    attributes: ["Male", "35-45", "Deep", "Authoritative"],
    duration: "0:15",
    rating: 4.7,
    downloads: 203
  }
];

interface AudioMarketplaceProps {
  className?: string;
}

export default function AudioMarketplace({ className }: AudioMarketplaceProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [filteredTokens, setFilteredTokens] = useState(AUDIO_TOKENS);

  const handleSearch = (query: string) => {
    console.log("Search query:", query);
    setSearchQuery(query);
    
    const filtered = AUDIO_TOKENS.filter(token =>
      token.name.toLowerCase().includes(query.toLowerCase()) ||
      token.attributes.some(attr => attr.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredTokens(filtered);
  };

  const handleLicense = (tokenId: string, tokenName: string) => {
    console.log(`License token: ${tokenId} - ${tokenName}`);
    // This would open a licensing modal in real implementation
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Search and Filters */}
      <Card className="hover-elevate">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search audio tokens..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
                data-testid="input-search-audio"
              />
            </div>
            
            <Select value={selectedFilter} onValueChange={setSelectedFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-filter">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="male">Male Voices</SelectItem>
                <SelectItem value="female">Female Voices</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="accents">Accents</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold" data-testid="text-results-count">
          {filteredTokens.length} Audio Tokens Available
        </h2>
        <Select defaultValue="popular">
          <SelectTrigger className="w-40" data-testid="select-sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Audio Tokens Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTokens.map((token) => (
          <Card key={token.id} className="hover-elevate overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base truncate" data-testid={`text-token-name-${token.id}`}>
                    {token.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground truncate">
                    by {token.creator}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span data-testid={`text-rating-${token.id}`}>{token.rating}</span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-1 mt-2">
                {token.attributes.slice(0, 3).map((attr) => (
                  <Badge key={attr} variant="secondary" className="text-xs">
                    {attr}
                  </Badge>
                ))}
                {token.attributes.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{token.attributes.length - 3}
                  </Badge>
                )}
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <AudioWaveform 
                audioName={token.name} 
                duration={token.duration}
                size="sm"
              />
              
              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <p className="font-semibold text-primary" data-testid={`text-price-${token.id}`}>
                    {token.price}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {token.downloads} downloads
                  </p>
                </div>
                
                <Button 
                  size="sm"
                  onClick={() => handleLicense(token.id, token.name)}
                  className="gap-2 hover-elevate"
                  data-testid={`button-license-${token.id}`}
                >
                  <ShoppingCart className="w-3 h-3" />
                  License
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTokens.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground">
              No audio tokens found matching your search criteria.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}