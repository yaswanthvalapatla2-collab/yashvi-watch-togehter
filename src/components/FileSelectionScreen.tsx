import React from 'react';
import { FileUpload } from './FileUpload';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Users, Video, Clock, ArrowLeft } from 'lucide-react';

interface PartnerFile {
  name: string;
  size: number;
  lastModified: number;
}

interface FileSelectionScreenProps {
  roomId: string;
  isHost: boolean;
  connectedUsers: number;
  selectedFile: File | null;
  partnerFile: PartnerFile | null;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  onBack: () => void;
  canStartWatching: boolean;
  onStartWatching: () => void;
}

export function FileSelectionScreen({
  roomId,
  isHost,
  connectedUsers,
  selectedFile,
  partnerFile,
  onFileSelect,
  onFileRemove,
  onBack,
  canStartWatching,
  onStartWatching
}: FileSelectionScreenProps) {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Room
          </Button>
          <div className="text-center">
            <h1 className="text-2xl font-bold">Select Video File</h1>
            <p className="text-muted-foreground">Room: {roomId}</p>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="text-sm">{connectedUsers} connected</span>
          </div>
        </div>

        {/* Room Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              File Selection Status
              {isHost && <Badge variant="secondary">Host</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Your File Status */}
              <div className="space-y-2">
                <h4 className="font-medium">Your File</h4>
                {selectedFile ? (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded">
                    <Video className="h-4 w-4 text-green-500" />
                    <span className="text-sm">{selectedFile.name}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded">
                    <Clock className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">No file selected</span>
                  </div>
                )}
              </div>

              {/* Partner's File Status */}
              <div className="space-y-2">
                <h4 className="font-medium">Partner's File</h4>
                {partnerFile ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 p-2 bg-muted rounded">
                      <Video className="h-4 w-4 text-green-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{partnerFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(partnerFile.size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded">
                    <Clock className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">Waiting for partner...</span>
                  </div>
                )}
              </div>
            </div>

            {/* File Matching Status */}
            {selectedFile && partnerFile && (
              <div className="mt-4">
                {selectedFile.name === partnerFile.name && selectedFile.size === partnerFile.size ? (
                  <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                      <Video className="h-4 w-4" />
                      <div>
                        <p className="font-medium">Files Match! Ready to watch together.</p>
                        <p className="text-sm opacity-80">Both name and file size are identical.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg">
                    <div className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                      <Clock className="h-4 w-4" />
                      <div>
                        <p className="font-medium">Files don't match.</p>
                        <p className="text-sm opacity-80">
                          {selectedFile.name !== partnerFile.name 
                            ? "File names are different." 
                            : selectedFile.size !== partnerFile.size 
                            ? "File sizes are different." 
                            : "Files don't match."
                          } Please select the exact same video file.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* File Upload */}
        <FileUpload
          selectedFile={selectedFile}
          onFileSelect={onFileSelect}
          onFileRemove={onFileRemove}
        />

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Important Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">1</Badge>
              <p><strong>Both users must select the exact same video file</strong> from their device storage</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">2</Badge>
              <p>The file names and sizes must match exactly for synchronization to work</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">3</Badge>
              <p>Once both files are selected and match, you can start watching together</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="min-w-fit">4</Badge>
              <p>The video will stay synchronized - if one person pauses, both videos pause</p>
            </div>
          </CardContent>
        </Card>

        {/* Start Watching Button */}
        {canStartWatching && (
          <div className="text-center">
            <Button onClick={onStartWatching} size="lg" className="px-8">
              <Video className="h-5 w-5 mr-2" />
              Start Watching Together
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}