import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Settings, Mic, DollarSign, Edit3, Save, Music, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  // Mock user data
  const [userData, setUserData] = useState({
    name: "Alex Johnson",
    email: "alex@example.com",
    bio: "Voice actor and content creator passionate about audio innovation.",
    location: "San Francisco, CA",
    website: "https://alexvoice.com"
  });

  const stats = [
    {
      title: "Total Tokens",
      value: "12",
      change: "+3 this month",
      icon: Music,
      color: "text-blue-600"
    },
    {
      title: "Total Earnings",
      value: "4.2 FLOW",
      change: "+0.8 FLOW",
      icon: DollarSign,
      color: "text-green-600"
    },
    {
      title: "Downloads",
      value: "127",
      change: "+23 this week",
      icon: TrendingUp,
      color: "text-purple-600"
    }
  ];

  const recentTokens = [
    { id: 1, name: "Morning Meditation Voice", earnings: "0.8 FLOW", downloads: 23, date: "2 days ago" },
    { id: 2, name: "Podcast Intro Sample", earnings: "1.2 FLOW", downloads: 45, date: "1 week ago" },
    { id: 3, name: "Character Voice Demo", earnings: "2.1 FLOW", downloads: 67, date: "2 weeks ago" }
  ];

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    setIsEditing(false);
    toast({
      title: "Profile Updated",
      description: "Your profile has been successfully updated.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/80 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-6 py-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-chart-1 to-chart-2 bg-clip-text text-transparent">
            My Profile
          </h1>
          <p className="text-lg text-muted-foreground">
            Manage your account, track your earnings, and monitor your audio tokens
          </p>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
              <User className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="tokens" className="gap-2" data-testid="tab-tokens">
              <Mic className="w-4 h-4" />
              My Tokens
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2" data-testid="tab-settings">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8 mt-8">
            {/* Profile Card */}
            <Card className="hover-elevate">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    <User className="w-6 h-6 text-primary" />
                    Profile Information
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                    disabled={isSaving}
                    className="gap-2"
                    data-testid="button-edit-profile"
                  >
                    {isSaving ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : isEditing ? (
                      <Save className="w-4 h-4" />
                    ) : (
                      <Edit3 className="w-4 h-4" />
                    )}
                    {isSaving ? "Saving..." : isEditing ? "Save" : "Edit"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src="/placeholder-avatar.jpg" />
                    <AvatarFallback className="text-lg bg-gradient-to-br from-primary/20 to-chart-1/20">
                      {userData.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold">{userData.name}</h3>
                    <p className="text-muted-foreground">{userData.email}</p>
                    <Badge variant="outline" className="gap-2 mt-2">
                      <Mic className="w-3 h-3" />
                      Verified Creator
                    </Badge>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Full Name</label>
                    {isEditing ? (
                      <Input 
                        value={userData.name}
                        onChange={(e) => setUserData(prev => ({ ...prev, name: e.target.value }))}
                        data-testid="input-name"
                      />
                    ) : (
                      <p className="p-2 text-sm">{userData.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Email</label>
                    {isEditing ? (
                      <Input 
                        value={userData.email}
                        onChange={(e) => setUserData(prev => ({ ...prev, email: e.target.value }))}
                        data-testid="input-email"
                      />
                    ) : (
                      <p className="p-2 text-sm">{userData.email}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Location</label>
                    {isEditing ? (
                      <Input 
                        value={userData.location}
                        onChange={(e) => setUserData(prev => ({ ...prev, location: e.target.value }))}
                        data-testid="input-location"
                      />
                    ) : (
                      <p className="p-2 text-sm">{userData.location}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Website</label>
                    {isEditing ? (
                      <Input 
                        value={userData.website}
                        onChange={(e) => setUserData(prev => ({ ...prev, website: e.target.value }))}
                        data-testid="input-website"
                      />
                    ) : (
                      <p className="p-2 text-sm">{userData.website}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Bio</label>
                  {isEditing ? (
                    <Textarea 
                      value={userData.bio}
                      onChange={(e) => setUserData(prev => ({ ...prev, bio: e.target.value }))}
                      rows={3}
                      data-testid="textarea-bio"
                    />
                  ) : (
                    <p className="p-2 text-sm">{userData.bio}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Stats Overview */}
            <div className="grid md:grid-cols-3 gap-6">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index} className="hover-elevate group">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                          <p className="text-2xl font-bold mt-2 text-primary" data-testid={`stat-${stat.title.toLowerCase().replace(' ', '-')}`}>
                            {stat.value}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-chart-1/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <Icon className={`w-6 h-6 ${stat.color}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="tokens" className="space-y-6 mt-8">
            <Card className="hover-elevate">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Mic className="w-6 h-6 text-primary" />
                  Recent Audio Tokens
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTokens.map((token) => (
                    <div key={token.id} className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                      <div>
                        <h4 className="font-medium">{token.name}</h4>
                        <p className="text-sm text-muted-foreground">{token.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">{token.earnings}</p>
                        <p className="text-sm text-muted-foreground">{token.downloads} downloads</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6 mt-8">
            <Card className="hover-elevate">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Settings className="w-6 h-6 text-primary" />
                  Account Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4">Notifications</h4>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Email notifications for new downloads</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Push notifications for earnings</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm">Marketing emails</span>
                      </label>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-4">Privacy</h4>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Make profile public</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Show earnings publicly</span>
                      </label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}