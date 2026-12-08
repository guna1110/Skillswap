import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Sparkles } from 'lucide-react';

interface TermsModalProps {
  open: boolean;
  onAccept: () => void;
  onClose: () => void;
}

export function TermsModal({ open, onAccept, onClose }: TermsModalProps) {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAccept = async () => {
    if (!agreed) {
      toast({
        title: "Please agree to the terms",
        description: "You must accept the terms and conditions to continue.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('terms_acceptance')
        .insert({ user_id: user.id });

      if (error) throw error;

      onAccept();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'An unexpected error occurred.',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
      <DialogContent className="sm:max-w-[500px] bg-background border-accent/20">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="w-6 h-6 text-accent" />
            Welcome to SkillSwap Communication
          </DialogTitle>
          <DialogDescription asChild><div className="text-muted-foreground pt-4 space-y-3">
            <p className="font-semibold text-foreground">By using SkillSwap's chat and video features, you agree to:</p>
            <ul className="space-y-2 pl-4 list-disc">
              <li>Communicate respectfully and professionally</li>
              <li>Avoid sharing personal or sensitive information</li>
              <li>Use this space only for educational and skill-exchange purposes</li>
              <li>Understand that SkillSwap may monitor or moderate sessions for safety reasons</li>
              <li>Any misuse or harassment will result in permanent account suspension</li>
            </ul>
          </div></DialogDescription>
        </DialogHeader>
        
        <div className="flex items-center space-x-2 py-4">
          <Checkbox 
            id="terms" 
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked === true)}
          />
          <label
            htmlFor="terms"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I agree to the Terms and Conditions
          </label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button 
            onClick={handleAccept}
            disabled={!agreed || loading}
            className="w-full bg-accent hover:bg-accent/90 text-foreground"
          >
            {loading ? 'Accepting...' : 'Accept and Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
