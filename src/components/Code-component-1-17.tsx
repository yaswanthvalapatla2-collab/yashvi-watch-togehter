import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Copy, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface RoomControlsProps {
  roomId: string | null;
  isHost: boolean;
  connectedUsers: number;
  onCreateRoom: () => void;
  onJoinRoom: (roomId: string) => void;
  onLeaveRoom: () => void;
}

export function RoomControls({ 
  roomId, 
  isHost, 
  connectedUsers, 
  onCreateRoom, 
  onJoinRoom, 
  onLeaveRoom 
}: RoomControlsProps) {
  const [joinRoomId, setJoinRoomId] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyRoomId = async () => {
    if (!roomId) return;
    
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      toast.success('Room ID copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy room ID');
    }
  };

  const handleJoinRoom = () => {
    if (joinRoomId.trim()) {
      onJoinRoom(joinRoomId.trim());
      setJoinRoomId('');
    }
  };

  if (roomId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Watch Party Room
            {isHost && <Badge variant="secondary">Host</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">Room ID</p>
              <code className="bg-muted px-2 py-1 rounded text-sm">{roomId}</code>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyRoomId}
              className="flex items-center gap-1"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{connectedUsers} user{connectedUsers !== 1 ? 's' : ''} connected</span>
            </div>
            <Button variant="outline" onClick={onLeaveRoom}>
              Leave Room
            </Button>
          </div>

          <div className="text-sm text-muted-foreground bg-muted p-3 rounded">
            <p><strong>Share this Room ID</strong> with someone to watch together!</p>
            <p className="mt-1">
              {isHost 
                ? "As the host, your playback controls will sync with other viewers." 
                : "The host controls playback for everyone in the room."
              }
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Join or Create a Watch Party
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Button onClick={onCreateRoom} className="w-full">
            Create New Room
          </Button>
          <p className="text-sm text-muted-foreground mt-2">
            Start a new watch party and invite others to join
          </p>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              placeholder="Enter Room ID"
              value={joinRoomId}
              onChange={(e) => setJoinRoomId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
            />
            <Button onClick={handleJoinRoom} disabled={!joinRoomId.trim()}>
              Join
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter a Room ID to join an existing watch party
          </p>
        </div>
      </CardContent>
    </Card>
  );
}