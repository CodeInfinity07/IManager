import { Badge } from "@/components/ui/badge";
import { Circle } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  hasError?: boolean;
}

export default function StatusBadge({ status, hasError }: StatusBadgeProps) {
  const isConnected = status === "connected";
  
  if (hasError) {
    return (
      <Badge variant="outline" className="border-destructive/50 text-destructive" data-testid="badge-status-error">
        <Circle className="w-2 h-2 mr-1.5 fill-current" />
        Error
      </Badge>
    );
  }
  
  if (isConnected) {
    return (
      <Badge variant="outline" className="border-chart-2/50 text-chart-2" data-testid="badge-status-connected">
        <Circle className="w-2 h-2 mr-1.5 fill-current" />
        Connected
      </Badge>
    );
  }
  
  return (
    <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground" data-testid="badge-status-disconnected">
      <Circle className="w-2 h-2 mr-1.5 fill-current" />
      Disconnected
    </Badge>
  );
}
