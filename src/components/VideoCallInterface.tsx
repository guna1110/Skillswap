import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
interface VideoCallInterfaceProps { open: boolean; onClose: () => void; partnerId: string; partnerName: string; partnerSkills: { teach: string[]; learn: string[] }; }
export function VideoCallInterface({ open, onClose, partnerName }: VideoCallInterfaceProps) {
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <DialogContent><DialogHeader><DialogTitle>Video call with {partnerName}</DialogTitle>
      <DialogDescription>Video calling is not available yet. No call has been started and your camera and microphone remain off. You can continue your lesson in chat.</DialogDescription>
    </DialogHeader><Button onClick={onClose}>Close</Button></DialogContent>
  </Dialog>;
}
