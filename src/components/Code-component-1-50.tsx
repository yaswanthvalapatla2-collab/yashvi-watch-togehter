import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Plus, UserPlus, Heart } from 'lucide-react';

interface WelcomeScreenProps {
  onCreateRoom: () => void;
  onJoinRoom: (roomId: string) => void;
}

export function WelcomeScreen({ onCreateRoom, onJoinRoom }: WelcomeScreenProps) {
  const [joinRoomId, setJoinRoomId] = useState('');

  const handleJoinRoom = () => {
    if (joinRoomId.trim()) {
      onJoinRoom(joinRoomId.trim());
      setJoinRoomId('');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo/Brand */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <Heart className="h-8 w-8 text-pink-500" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              Yashvi
            </h1>
          </div>
          <p className="text-muted-foreground">
            Watch movies together, no matter the distance
          </p>
        </div>

        {/* Room Options */}
        <div className="space-y-4">
          {/* Create Room Card */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={onCreateRoom}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-green-500" />
                Create New Room
                <Badge variant="secondary">Host</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Start a new watch party and invite someone special to join you
              </p>
              <Button className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Room
              </Button>
            </CardContent>
          </Card>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          {/* Join Room Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-blue-500" />
                Join Existing Room
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Got a Room ID? Join someone's watch party
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter Room ID"
                  value={joinRoomId}
                  onChange={(e) => setJoinRoomId(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
                  maxLength={6}
                />
                <Button onClick={handleJoinRoom} disabled={!joinRoomId.trim()}>
                  Join
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* How it works */}
        <Card className="bg-muted/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              How Yashvi Works
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">1</Badge>
              <p>Create or join a room</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">2</Badge>
              <p>Both people select the same video file</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">3</Badge>
              <p>Start voice call and watch together!</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">4</Badge>
              <p>Video stays in sync automatically</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}