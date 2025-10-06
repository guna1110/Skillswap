import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Video, VideoOff, Phone, Monitor, Maximize, Star } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface VideoCallInterfaceProps {
  open: boolean;
  onClose: () => void;
  partnerId: string;
  partnerName: string;
  partnerSkills: { teach: string[], learn: string[] };
}

export function VideoCallInterface({ open, onClose, partnerId, partnerName, partnerSkills }: VideoCallInterfaceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [callStartTime, setCallStartTime] = useState<Date | null>(null);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [rating, setRating] = useState(0);
  const [showRatingDialog, setShowRatingDialog] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!open || !user) return;

    initializeCall();

    return () => {
      cleanupCall();
    };
  }, [open, user, partnerId]);

  const initializeCall = async () => {
    try {
      // Create call session
      const { data: session, error: sessionError } = await supabase
        .from('call_sessions')
        .insert({
          caller_id: user!.id,
          callee_id: partnerId,
          status: 'pending',
        })
        .select()
        .single();

      if (sessionError) throw sessionError;
      setSessionId(session.id);
      setCallStartTime(new Date());

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Initialize WebRTC connection
      const configuration: RTCConfiguration = {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      };

      const pc = new RTCPeerConnection(configuration);
      peerConnectionRef.current = pc;

      // Add local stream tracks
      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      // Handle remote stream
      pc.ontrack = (event) => {
        if (remoteVideoRef.current && event.streams[0]) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      // Handle ICE connection state changes
      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
          handleReconnect();
        }
      };

      // Update session status
      await supabase
        .from('call_sessions')
        .update({ status: 'active' })
        .eq('id', session.id);

    } catch (error: any) {
      toast({
        title: 'Error starting call',
        description: error.message,
        variant: 'destructive',
      });
      onClose();
    }
  };

  const handleReconnect = async () => {
    toast({
      title: 'Connection lost',
      description: 'Attempting to reconnect...',
    });
    // Implement reconnection logic here
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoOff(!videoTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!screenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });

        screenStreamRef.current = screenStream;
        const videoTrack = screenStream.getVideoTracks()[0];

        if (peerConnectionRef.current) {
          const sender = peerConnectionRef.current
            .getSenders()
            .find((s) => s.track?.kind === 'video');

          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        }

        videoTrack.onended = () => {
          toggleScreenShare();
        };

        setScreenSharing(true);
      } else {
        if (screenStreamRef.current) {
          screenStreamRef.current.getTracks().forEach((track) => track.stop());
        }

        if (localStreamRef.current && peerConnectionRef.current) {
          const videoTrack = localStreamRef.current.getVideoTracks()[0];
          const sender = peerConnectionRef.current
            .getSenders()
            .find((s) => s.track?.kind === 'video');

          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        }

        setScreenSharing(false);
      }
    } catch (error: any) {
      toast({
        title: 'Screen sharing error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const toggleFullscreen = () => {
    if (!fullscreen) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
    setFullscreen(!fullscreen);
  };

  const cleanupCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
  };

  const handleEndCall = async () => {
    if (!sessionId || !callStartTime) return;

    const duration = Math.floor((Date.now() - callStartTime.getTime()) / 1000);

    await supabase
      .from('call_sessions')
      .update({
        status: 'ended',
        ended_at: new Date().toISOString(),
        duration_seconds: duration,
      })
      .eq('id', sessionId);

    setShowEndDialog(false);
    setShowRatingDialog(true);
  };

  const submitRating = async () => {
    if (!sessionId) return;

    await supabase
      .from('call_sessions')
      .update({ rating })
      .eq('id', sessionId);

    toast({
      title: 'Thank you for your feedback!',
      description: 'Your rating helps improve SkillSwap.',
    });

    setShowRatingDialog(false);
    onClose();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={() => setShowEndDialog(true)}>
        <DialogContent className="sm:max-w-[90vw] h-[90vh] p-0 bg-[#4B3B33]">
          <div className="relative w-full h-full flex flex-col">
            {/* Partner Skills Header */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-black/50 backdrop-blur-sm px-6 py-2 rounded-full text-white text-sm">
              <span className="font-medium">Teaching:</span> {partnerSkills.teach.join(', ')} 
              {' • '}
              <span className="font-medium">Learning:</span> {partnerSkills.learn.join(', ')}
            </div>

            {/* Video Grid */}
            <div className="flex-1 relative">
              {/* Remote Video (Large) */}
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />

              {/* Local Video (Small, Picture-in-Picture) */}
              <div className="absolute bottom-4 right-4 w-64 h-48 rounded-lg overflow-hidden border-2 border-white/20 shadow-lg">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Partner Name */}
              <div className="absolute top-20 left-4 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-lg text-white">
                <p className="font-medium">{partnerName}</p>
              </div>
            </div>

            {/* Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4">
              <Button
                onClick={toggleMute}
                variant={muted ? 'destructive' : 'secondary'}
                size="icon"
                className="rounded-full w-12 h-12"
              >
                {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </Button>

              <Button
                onClick={toggleVideo}
                variant={videoOff ? 'destructive' : 'secondary'}
                size="icon"
                className="rounded-full w-12 h-12"
              >
                {videoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
              </Button>

              <Button
                onClick={toggleScreenShare}
                variant={screenSharing ? 'default' : 'secondary'}
                size="icon"
                className="rounded-full w-12 h-12"
              >
                <Monitor className="w-5 h-5" />
              </Button>

              <Button
                onClick={toggleFullscreen}
                variant="secondary"
                size="icon"
                className="rounded-full w-12 h-12"
              >
                <Maximize className="w-5 h-5" />
              </Button>

              <Button
                onClick={() => setShowEndDialog(true)}
                variant="destructive"
                size="icon"
                className="rounded-full w-12 h-12"
              >
                <Phone className="w-5 h-5 rotate-135" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* End Call Confirmation */}
      <AlertDialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>End Video Call</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to end this video call?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue Call</AlertDialogCancel>
            <AlertDialogAction onClick={handleEndCall}>End Call</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rating Dialog */}
      <AlertDialog open={showRatingDialog} onOpenChange={setShowRatingDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rate Your Session</AlertDialogTitle>
            <AlertDialogDescription>
              How was your learning experience with {partnerName}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-center gap-2 py-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <Button
                key={star}
                variant="ghost"
                size="icon"
                onClick={() => setRating(star)}
                className="hover:scale-110 transition-transform"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'
                  }`}
                />
              </Button>
            ))}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setShowRatingDialog(false); onClose(); }}>
              Skip
            </AlertDialogCancel>
            <AlertDialogAction onClick={submitRating} disabled={rating === 0}>
              Submit Rating
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
