import React, { useState, useEffect, useRef } from 'react';
import { VideoPlayer } from './components/VideoPlayer';
import { RoomControls } from './components/RoomControls';
import { FileUpload } from './components/FileUpload';
import { ChatPanel } from './components/ChatPanel';
import { PhoneCallCoordinator } from './components/PhoneCallCoordinator';
import { ThemeToggle } from './components/ThemeToggle';
import { WelcomeScreen } from './components/WelcomeScreen';
import { FileSelectionScreen } from './components/FileSelectionScreen';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Separator } from './components/ui/separator';
import { Badge } from './components/ui/badge';
import { Play, Pause, Users, Video, Phone, ArrowLeft, Heart } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Toaster } from './components/ui/sonner';
import { RoomSyncManager } from './utils/roomSync';

interface Message {
  id: string;
  user: string;
  text: string;
  timestamp: Date;
  isSystem?: boolean;
}

type AppScreen = 'welcome' | 'file-selection' | 'watching';

export default function App() {
  // App state
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  
  // Video state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Room state
  const [roomId, setRoomId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState(1);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isOnPhoneCall, setIsOnPhoneCall] = useState(false);

  // Room sync manager
  const roomSyncRef = useRef<RoomSyncManager | null>(null);
  const [currentUser] = useState(`User${Math.floor(Math.random() * 1000)}`);
  
  // Initialize room sync manager
  useEffect(() => {
    roomSyncRef.current = new RoomSyncManager(
      `user_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      currentUser
    );

    const roomSync = roomSyncRef.current;

    // Listen for room state changes
    const handleRoomStateChanged = () => {
      updateStateFromRoom();
    };

    const handleVideoStateChanged = () => {
      const videoState = roomSync.getVideoState();
      if (videoState && videoState.updatedBy !== roomSync.getCurrentUser()?.id) {
        setIsPlaying(videoState.isPlaying);
        setCurrentTime(videoState.currentTime);
      }
    };

    roomSync.on('roomStateChanged', handleRoomStateChanged);
    roomSync.on('videoStateChanged', handleVideoStateChanged);

    return () => {
      roomSync.off('roomStateChanged', handleRoomStateChanged);
      roomSync.off('videoStateChanged', handleVideoStateChanged);
      roomSync.destroy();
    };
  }, [currentUser]);

  // Update local state from room sync
  const updateStateFromRoom = () => {
    const roomSync = roomSyncRef.current;
    if (!roomSync) return;

    const users = roomSync.getConnectedUsers();
    const roomMessages = roomSync.getMessages();
    const currentUserData = roomSync.getCurrentUser();

    setConnectedUsers(users.length);
    setIsHost(currentUserData?.isHost || false);
    
    // Convert messages to local format
    const convertedMessages: Message[] = roomMessages.map(msg => ({
      id: msg.id,
      user: msg.user,
      text: msg.text,
      timestamp: new Date(msg.timestamp),
      isSystem: msg.isSystem
    }));
    setMessages(convertedMessages);
  };

  // Room management
  const handleCreateRoom = () => {
    const roomSync = roomSyncRef.current;
    if (!roomSync) return;

    const newRoomId = roomSync.createRoom();
    setRoomId(newRoomId);
    setIsHost(true);
    setCurrentScreen('file-selection');
    updateStateFromRoom();
    toast.success('Room created successfully!');
  };

  const handleJoinRoom = (joinRoomId: string) => {
    const roomSync = roomSyncRef.current;
    if (!roomSync) return;

    const joined = roomSync.joinRoom(joinRoomId);
    if (joined) {
      setRoomId(joinRoomId);
      setCurrentScreen('file-selection');
      updateStateFromRoom();
      toast.success('Joined room successfully!');
    } else {
      toast.error('Room not found. Please check the Room ID.');
    }
  };

  const handleLeaveRoom = () => {
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      roomSync.leaveRoom();
    }
    
    setRoomId(null);
    setIsHost(false);
    setConnectedUsers(1);
    setMessages([]);
    setSelectedFile(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setIsOnPhoneCall(false);
    setCurrentScreen('welcome');
    toast.info('Left the room');
  };

  // Video controls - ANY user can control playback
  const handlePlayPause = () => {
    const newPlayState = !isPlaying;
    setIsPlaying(newPlayState);
    
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      roomSync.updateVideoState(newPlayState, currentTime);
      // Add system message showing who controlled it
      roomSync.sendMessage(`${currentUser} ${newPlayState ? 'played' : 'paused'} the video`);
      updateStateFromRoom();
    }
  };

  const handleSeek = (time: number) => {
    setCurrentTime(time);
    
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      roomSync.updateVideoState(isPlaying, time);
      roomSync.sendMessage(`${currentUser} seeked to ${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, '0')}`);
      updateStateFromRoom();
    }
  };

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time);
    
    // Sync time updates from any user (throttled)
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      // Only sync every 3 seconds to avoid spam during normal playback
      const now = Date.now();
      if (!handleTimeUpdate.lastSync || now - handleTimeUpdate.lastSync > 3000) {
        roomSync.updateVideoState(isPlaying, time);
        handleTimeUpdate.lastSync = now;
      }
    }
  };
  (handleTimeUpdate as any).lastSync = 0;

  const handleDurationChange = (newDuration: number) => {
    setDuration(newDuration);
  };

  // File management
  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setIsPlaying(false);
    setCurrentTime(0);
    
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      roomSync.updateSelectedFile(file);
      updateStateFromRoom();
    }
    toast.success('Video file loaded successfully!');
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      roomSync.removeSelectedFile();
      updateStateFromRoom();
    }
  };

  // Chat functionality
  const handleSendMessage = (text: string) => {
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      roomSync.sendMessage(text);
      updateStateFromRoom();
    }
  };

  // New handlers for the updated flow
  const handleStartWatching = () => {
    setCurrentScreen('watching');
    const roomSync = roomSyncRef.current;
    if (roomSync) {
      roomSync.sendMessage('Started watching together! 🎬');
      updateStateFromRoom();
    }
    toast.success('Enjoy your movie together!');
  };

  const handleBackToFileSelection = () => {
    setCurrentScreen('file-selection');
  };

  const handlePhoneCallStatusChange = (onCall: boolean) => {
    setIsOnPhoneCall(onCall);
  };

  // Check if all users have matching files (name and size)
  const canStartWatching = () => {
    const roomSync = roomSyncRef.current;
    if (!roomSync || !selectedFile) return false;
    
    const users = roomSync.getConnectedUsers();
    if (users.length < 2) return false;
    
    return roomSync.areFilesMatching();
  };

  // Get partner file info for display
  const getPartnerFileInfo = () => {
    const roomSync = roomSyncRef.current;
    if (!roomSync) return null;
    
    const users = roomSync.getConnectedUsers();
    const currentUserId = roomSync.getCurrentUser()?.id;
    const partner = users.find(user => user.id !== currentUserId);
    
    return partner?.selectedFile || null;
  };



  // Render different screens based on current state
  if (currentScreen === 'welcome') {
    return (
      <>
        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        <WelcomeScreen
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
        />
        <Toaster />
      </>
    );
  }

  if (currentScreen === 'file-selection') {
    return (
      <>
        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        <FileSelectionScreen
          roomId={roomId!}
          isHost={isHost}
          connectedUsers={connectedUsers}
          selectedFile={selectedFile}
          partnerFile={getPartnerFileInfo()}
          onFileSelect={handleFileSelect}
          onFileRemove={handleFileRemove}
          onBack={handleLeaveRoom}
          canStartWatching={canStartWatching()}
          onStartWatching={handleStartWatching}
        />
        <Toaster />
      </>
    );
  }

  // Watching screen
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={handleBackToFileSelection}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to File Selection
          </Button>
          
          <div className="text-center">
            <div className="flex items-center gap-2 justify-center">
              <Heart className="h-6 w-6 text-pink-500" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                Yashvi
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">Room: {roomId}</p>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span className="text-sm">{connectedUsers}</span>
            </div>
            {isOnPhoneCall && (
              <Badge variant="default" className="bg-green-500">
                <Phone className="h-3 w-3 mr-1" />
                On Phone Call
              </Badge>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Video and Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Video Player */}
            <VideoPlayer
              videoFile={selectedFile}
              isPlaying={isPlaying}
              currentTime={currentTime}
              onPlayPause={handlePlayPause}
              onTimeUpdate={handleTimeUpdate}
              onDurationChange={handleDurationChange}
              onSeek={handleSeek}
              syncTime={(() => {
                const roomSync = roomSyncRef.current;
                const videoState = roomSync?.getVideoState();
                const currentUserId = roomSync?.getCurrentUser()?.id;
                // Sync from other users, not from self
                return videoState?.updatedBy !== currentUserId ? videoState?.currentTime : undefined;
              })()}
            />

            {/* Video Info and Actions */}
            {selectedFile && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Video className="h-5 w-5" />
                      {selectedFile.name}
                    </span>
                    <Badge variant="secondary">
                      {isHost ? 'Host' : 'Viewer'} • Shared Controls
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      Duration: {Math.floor(duration / 60)}:{Math.floor(duration % 60).toString().padStart(2, '0')}
                    </div>
                    
                    {roomId && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handlePlayPause}
                          disabled={!selectedFile}
                          className="flex items-center gap-1"
                        >
                          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          {isPlaying ? 'Pause' : 'Play'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSeek(0)}
                          disabled={!selectedFile}
                          className="flex items-center gap-1"
                        >
                          <Video className="h-4 w-4" />
                          Restart
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Synchronized Playback Notice */}
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm">
                  <Video className="h-4 w-4 text-green-500" />
                  <span>
                    <strong>Synchronized Playback Active</strong> - 
                    Anyone can control playback and it syncs to all viewers
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Phone Call Coordination and Chat */}
          <div className="space-y-4">
            {/* Phone Call Coordination */}
            <PhoneCallCoordinator
              isInRoom={!!roomId}
              connectedUsers={connectedUsers}
              currentUser={currentUser}
              onSendMessage={handleSendMessage}
            />

            {/* Chat Panel */}
            <Separator />
            <div className="h-96">
              <ChatPanel
                messages={messages}
                currentUser={currentUser}
                onSendMessage={handleSendMessage}
                isConnected={!!roomId}
              />
            </div>
          </div>
        </div>
      </div>
      
      <Toaster />
    </div>
  );
}