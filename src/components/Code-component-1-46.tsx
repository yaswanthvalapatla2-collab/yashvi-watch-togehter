import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface VoiceCallProps {
  isInRoom: boolean;
  connectedUsers: number;
  onCallStateChange: (isInCall: boolean) => void;
}

export function VoiceCall({ isInRoom, connectedUsers, onCallStateChange }: VoiceCallProps) {
  const [isInCall, setIsInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isInCall) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isInCall]);

  const startCall = async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsInCall(true);
      onCallStateChange(true);
      toast.success('Voice call started!');
      
      // In a real implementation, you would set up WebRTC here
      // For demo purposes, we'll just simulate the call
      
    } catch (error) {
      toast.error('Failed to access microphone');
    }
  };

  const endCall = () => {
    setIsInCall(false);
    setIsMuted(false);
    onCallStateChange(false);
    toast.info('Call ended');
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    toast.info(isMuted ? 'Microphone unmuted' : 'Microphone muted');
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isInRoom) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Phone className="h-5 w-5" />
          Voice Call
          {isInCall && <Badge variant="default" className="bg-green-500">In Call</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isInCall ? (
          <>
            <div className="text-center">
              <div className="text-2xl font-mono">{formatDuration(callDuration)}</div>
              <p className="text-sm text-muted-foreground">
                {connectedUsers} participant{connectedUsers !== 1 ? 's' : ''} in call
              </p>
            </div>
            
            <div className="flex gap-2 justify-center">
              <Button
                variant={isMuted ? 'destructive' : 'outline'}
                size="sm"
                onClick={toggleMute}
                className="flex items-center gap-2"
              >
                {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {isMuted ? 'Unmute' : 'Mute'}
              </Button>
              
              <Button
                variant="destructive"
                size="sm"
                onClick={endCall}
                className="flex items-center gap-2"
              >
                <PhoneOff className="h-4 w-4" />
                End Call
              </Button>
            </div>

            <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
              <p><strong>Call in progress</strong></p>
              <p>Your voice will mix with the video audio for a cinema-like experience!</p>
            </div>
          </>
        ) : (
          <>
            <Button onClick={startCall} className="w-full">
              <Phone className="h-4 w-4 mr-2" />
              Start Voice Call
            </Button>
            <p className="text-sm text-muted-foreground">
              Start a voice call to talk while watching together. Video audio will continue playing.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}