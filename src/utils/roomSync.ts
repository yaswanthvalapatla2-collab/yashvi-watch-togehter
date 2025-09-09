// Room synchronization utilities for cross-tab communication

export interface RoomUser {
  id: string;
  name: string;
  isHost: boolean;
  lastSeen: number;
  selectedFile?: {
    name: string;
    size: number;
    lastModified: number;
  };
}

export interface RoomState {
  id: string;
  users: { [userId: string]: RoomUser };
  messages: Array<{
    id: string;
    user: string;
    text: string;
    timestamp: number;
    isSystem?: boolean;
  }>;
  videoState: {
    isPlaying: boolean;
    currentTime: number;
    lastUpdate: number;
    updatedBy?: string;
  };
  createdAt: number;
}

export class RoomSyncManager {
  private roomId: string | null = null;
  private userId: string;
  private userName: string;
  private isHost: boolean = false;
  private listeners: { [key: string]: Function[] } = {};
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(userId: string, userName: string) {
    this.userId = userId;
    this.userName = userName;
    
    // Listen for storage changes from other tabs
    window.addEventListener('storage', this.handleStorageChange);
    
    // Start heartbeat to track active users
    this.startHeartbeat();
  }

  private handleStorageChange = (e: StorageEvent) => {
    if (e.key?.startsWith('room_') && this.roomId) {
      const roomKey = `room_${this.roomId}`;
      if (e.key === roomKey) {
        this.emit('roomStateChanged');
      }
    }
  };

  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.roomId) {
        this.updateUserHeartbeat();
        this.cleanupInactiveUsers();
      }
    }, 2000); // Update every 2 seconds
  }

  private updateUserHeartbeat() {
    if (!this.roomId) return;
    
    const roomState = this.getRoomState();
    if (roomState) {
      roomState.users[this.userId] = {
        ...roomState.users[this.userId],
        lastSeen: Date.now()
      };
      this.saveRoomState(roomState);
    }
  }

  private cleanupInactiveUsers() {
    if (!this.roomId) return;
    
    const roomState = this.getRoomState();
    if (!roomState) return;

    const now = Date.now();
    const timeout = 10000; // 10 seconds timeout
    let changed = false;

    Object.keys(roomState.users).forEach(userId => {
      if (now - roomState.users[userId].lastSeen > timeout) {
        delete roomState.users[userId];
        changed = true;
      }
    });

    if (changed) {
      this.saveRoomState(roomState);
      this.emit('roomStateChanged');
    }
  }

  createRoom(): string {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.roomId = roomId;
    this.isHost = true;

    const roomState: RoomState = {
      id: roomId,
      users: {
        [this.userId]: {
          id: this.userId,
          name: this.userName,
          isHost: true,
          lastSeen: Date.now()
        }
      },
      messages: [{
        id: Date.now().toString(),
        user: 'System',
        text: `Room ${roomId} created`,
        timestamp: Date.now(),
        isSystem: true
      }],
      videoState: {
        isPlaying: false,
        currentTime: 0,
        lastUpdate: Date.now()
      },
      createdAt: Date.now()
    };

    this.saveRoomState(roomState);
    return roomId;
  }

  joinRoom(roomId: string): boolean {
    const roomState = this.getRoomState(roomId);
    if (!roomState) {
      return false; // Room doesn't exist
    }

    this.roomId = roomId;
    this.isHost = false;

    // Add user to room
    roomState.users[this.userId] = {
      id: this.userId,
      name: this.userName,
      isHost: false,
      lastSeen: Date.now()
    };

    // Add join message
    roomState.messages.push({
      id: Date.now().toString(),
      user: 'System',
      text: `${this.userName} joined the room`,
      timestamp: Date.now(),
      isSystem: true
    });

    this.saveRoomState(roomState);
    this.emit('roomStateChanged');
    return true;
  }

  leaveRoom() {
    if (!this.roomId) return;

    const roomState = this.getRoomState();
    if (roomState && roomState.users[this.userId]) {
      // Add leave message
      roomState.messages.push({
        id: Date.now().toString(),
        user: 'System',
        text: `${this.userName} left the room`,
        timestamp: Date.now(),
        isSystem: true
      });

      // Remove user
      delete roomState.users[this.userId];
      
      // If host left and there are other users, make first user host
      const remainingUsers = Object.values(roomState.users);
      if (this.isHost && remainingUsers.length > 0) {
        remainingUsers[0].isHost = true;
        roomState.messages.push({
          id: (Date.now() + 1).toString(),
          user: 'System',
          text: `${remainingUsers[0].name} is now the host`,
          timestamp: Date.now() + 1,
          isSystem: true
        });
      }

      this.saveRoomState(roomState);
    }

    this.roomId = null;
    this.isHost = false;
  }

  updateSelectedFile(file: File) {
    if (!this.roomId) return;

    const roomState = this.getRoomState();
    if (roomState && roomState.users[this.userId]) {
      roomState.users[this.userId].selectedFile = {
        name: file.name,
        size: file.size,
        lastModified: file.lastModified
      };

      // Add system message
      roomState.messages.push({
        id: Date.now().toString(),
        user: 'System',
        text: `${this.userName} selected: ${file.name}`,
        timestamp: Date.now(),
        isSystem: true
      });

      this.saveRoomState(roomState);
      this.emit('roomStateChanged');
    }
  }

  removeSelectedFile() {
    if (!this.roomId) return;

    const roomState = this.getRoomState();
    if (roomState && roomState.users[this.userId]) {
      delete roomState.users[this.userId].selectedFile;

      // Add system message
      roomState.messages.push({
        id: Date.now().toString(),
        user: 'System',
        text: `${this.userName} removed their video file`,
        timestamp: Date.now(),
        isSystem: true
      });

      this.saveRoomState(roomState);
      this.emit('roomStateChanged');
    }
  }

  updateVideoState(isPlaying: boolean, currentTime: number) {
    if (!this.roomId) return; // Remove host-only restriction

    const roomState = this.getRoomState();
    if (roomState) {
      roomState.videoState = {
        isPlaying,
        currentTime,
        lastUpdate: Date.now(),
        updatedBy: this.userId
      };

      this.saveRoomState(roomState);
      this.emit('videoStateChanged');
    }
  }

  sendMessage(text: string) {
    if (!this.roomId) return;

    const roomState = this.getRoomState();
    if (roomState) {
      roomState.messages.push({
        id: Date.now().toString(),
        user: this.userName,
        text,
        timestamp: Date.now()
      });

      this.saveRoomState(roomState);
      this.emit('roomStateChanged');
    }
  }

  getRoomState(roomId?: string): RoomState | null {
    const id = roomId || this.roomId;
    if (!id) return null;

    const stored = localStorage.getItem(`room_${id}`);
    return stored ? JSON.parse(stored) : null;
  }

  private saveRoomState(roomState: RoomState) {
    localStorage.setItem(`room_${roomState.id}`, JSON.stringify(roomState));
  }

  getConnectedUsers(): RoomUser[] {
    const roomState = this.getRoomState();
    return roomState ? Object.values(roomState.users) : [];
  }

  getMessages() {
    const roomState = this.getRoomState();
    return roomState ? roomState.messages : [];
  }

  getVideoState() {
    const roomState = this.getRoomState();
    return roomState ? roomState.videoState : null;
  }

  areFilesMatching(): boolean {
    const users = this.getConnectedUsers();
    const filesWithSize = users
      .filter(user => user.selectedFile)
      .map(user => user.selectedFile!);

    if (filesWithSize.length < 2) return false;

    // Check if all files have same name and size
    const firstFile = filesWithSize[0];
    return filesWithSize.every(file => 
      file.name === firstFile.name && 
      file.size === firstFile.size
    );
  }

  getCurrentUser(): RoomUser | null {
    const roomState = this.getRoomState();
    return roomState?.users[this.userId] || null;
  }

  // Event system
  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Function) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  private emit(event: string, data?: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  destroy() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    window.removeEventListener('storage', this.handleStorageChange);
    this.listeners = {};
  }
}