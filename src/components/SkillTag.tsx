import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface SkillTagProps {
  skill: string;
  variant?: "teach" | "learn" | "default";
  size?: "sm" | "md" | "lg";
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
}

export function SkillTag({ 
  skill, 
  variant = "default", 
  size = "md", 
  removable = false, 
  onRemove,
  className 
}: SkillTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border transition-all duration-200",
        {
          // Variants
          "bg-primary/10 border-primary/30 text-foreground": variant === "teach",
          "bg-accent/10 border-accent/30 text-accent-foreground": variant === "learn",
          "bg-card-accent border-border text-foreground": variant === "default",
          
          // Sizes
          "text-xs px-2 py-1": size === "sm",
          "text-sm px-3 py-1.5": size === "md",
          "text-base px-4 py-2": size === "lg",
        },
        className
      )}
    >
      <span className="break-words">{skill}</span>
      {removable && (
        <Button variant="ghost" size="icon" aria-label={`Remove ${skill}`}
          onClick={onRemove}
          className="hover:bg-destructive/20 rounded-full p-0.5 transition-colors"
        >
          <X className="w-3 h-3" />
        </Button>
      )}
    </span>
  );
}