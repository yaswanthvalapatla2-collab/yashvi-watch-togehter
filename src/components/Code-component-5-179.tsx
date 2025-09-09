import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Phone, PhoneCall, Copy, Check, MessageCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface PhoneCallCoordinatorProps {
  isInRoom: boolean;
  connectedUsers: number;
  currentUser: string;
  onSendMessage: (message: string) => void;
}

export function PhoneCallCoordinator({ 
  isInRoom, 
  connectedUsers, 
  currentUser,
  onSendMessage 
}: PhoneCallCoordinatorProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isCallActive, setIsCallActive] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isInRoom) {
    return null;
  }

  const handleShareNumber = () => {
    if (!phoneNumber.trim()) {
      toast.error('Please enter your phone number first');
      return;
    }

    onSendMessage(`📞 My phone number: ${phoneNumber} - Call me to talk while we watch!`);
    toast.success('Phone number shared in chat');
  };

  const handleCopyNumber = async () => {
    if (!phoneNumber.trim()) return;
    
    try {
      await navigator.clipboard.writeText(phoneNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Phone number copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy phone number');
    }
  };

  const handleCallStatusToggle = () => {
    const newStatus = !isCallActive;
    setIsCallActive(newStatus);
    
    if (newStatus) {
      onSendMessage(`📱 ${currentUser} is now on a phone call and watching together!`);
      toast.success('Call status updated - others will know you\'re on a call');
    } else {
      onSendMessage(`📱 ${currentUser} ended their phone call but is still watching`);
      toast.info('Call status updated');
    }
  };

  const sendQuickMessage = (message: string) => {
    onSendMessage(message);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Phone className="h-5 w-5" />
          Phone Call Coordination
          {isCallActive && <Badge variant="default" className="bg-green-500">On Call</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Phone Number Input */}
        <div className="space-y-2">
          <Label htmlFor="phone">Your Phone Number</Label>
          <div className="flex gap-2">
            <Input
              id="phone"
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="flex-1"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopyNumber}
              disabled={!phoneNumber.trim()}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button 
            onClick={handleShareNumber} 
            className="w-full"
            disabled={!phoneNumber.trim()}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Share Number in Chat
          </Button>
          
          <Button 
            variant={isCallActive ? "destructive" : "secondary"}
            onClick={handleCallStatusToggle}
            className="w-full"
          >
            <PhoneCall className="h-4 w-4 mr-2" />
            {isCallActive ? 'End Call Status' : 'Mark as On Call'}
          </Button>
        </div>

        {/* Quick Messages */}
        <div className="space-y-2">
          <Label>Quick Messages</Label>
          <div className="grid grid-cols-1 gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => sendQuickMessage('📞 Ready for a phone call!')}
              className="text-xs justify-start"
            >
              "Ready for a phone call!"
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => sendQuickMessage('📱 Call me now, I\'m free!')}
              className="text-xs justify-start"
            >
              "Call me now, I'm free!"
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => sendQuickMessage('🎬 Let\'s start the movie and call!')}
              className="text-xs justify-start"
            >
              "Let's start the movie and call!"
            </Button>
          </div>
        </div>

        {/* Info */}
        <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
          <p><strong>Phone Call + Movie Watching</strong></p>
          <p>Share your number, make a regular phone call, and watch movies together! 
             The movie audio and your call audio will play simultaneously on your device.</p>
        </div>

        {/* Status */}
        {isCallActive && (
          <div className="text-xs text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-950 p-3 rounded border border-green-200 dark:border-green-800">
            <p><strong>📱 You're marked as "On Call"</strong></p>
            <p>Others in the room know you're talking on the phone while watching!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}