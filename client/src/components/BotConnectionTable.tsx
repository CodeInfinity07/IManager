import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, ArrowUp, ArrowDown, Key, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import StatusBadge from "./StatusBadge";
import IdTokenDialog from "./IdTokenDialog";
import { format } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface BotConnectionData {
  id: number;
  botUid: string;
  clubCode: string;
  clubName: string;
  domain: string | null;
  status: string;
  message: string | null;
  ipAddress: string | null;
  lastConnected: Date | null;
  lastDisconnected: Date | null;
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
  connectionCount: number;
  disconnectionCount: number;
  errorCount: number;
  accessToken?: string | null;
  duid?: string | null;
  idfa?: string | null;
  tokenName?: string | null;
  snuid?: string | null;
  email?: string | null;
  deviceToken?: string | null;
  isActive?: boolean | number;
}

interface BotConnectionTableProps {
  data: BotConnectionData[];
}

type SortField = keyof BotConnectionData;
type SortDirection = "asc" | "desc" | null;

export default function BotConnectionTable({ data }: BotConnectionTableProps) {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [selectedBot, setSelectedBot] = useState<BotConnectionData | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updatingIds, setUpdatingIds] = useState<Set<number>>(new Set());
  const queryClient = useQueryClient();

  const handleToggleActive = async (bot: BotConnectionData) => {
    const newIsActive = !bot.isActive;
    setUpdatingIds(prev => new Set(prev).add(bot.id));
    
    try {
      await apiRequest("PATCH", `/api/bot-connections/${bot.id}/active`, { isActive: newIsActive });
      queryClient.invalidateQueries({ queryKey: ["/api/bot-connections"] });
    } catch (error) {
      console.error("Failed to update active status:", error);
    } finally {
      setUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(bot.id);
        return next;
      });
    }
  };

  const hasCredentials = (bot: BotConnectionData) => {
    return !!(bot.accessToken || bot.duid || bot.idfa || bot.snuid || bot.email || bot.deviceToken);
  };

  const openTokenDialog = (bot: BotConnectionData) => {
    setSelectedBot(bot);
    setDialogOpen(true);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortField(null);
        setSortDirection(null);
      } else {
        setSortDirection("asc");
      }
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortField || !sortDirection) return 0;

    const aValue = a[sortField];
    const bValue = b[sortField];

    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;

    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 ml-1.5" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="w-3.5 h-3.5 ml-1.5" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 ml-1.5" />
    );
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "-";
    return format(date, "MMM dd, HH:mm");
  };

  const truncateUid = (uid: string) => {
    if (uid.length <= 14) return uid;
    return uid.substring(0, 14) + "...";
  };

  const formatDomainUrl = (domain: string | null) => {
    if (!domain) return null;
    if (!domain.startsWith("http://") && !domain.startsWith("https://")) {
      return `https://${domain}`;
    }
    return domain;
  };

  return (
    <div className="border rounded-md">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[140px]">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-xs font-semibold uppercase tracking-wide hover-elevate"
                  onClick={() => handleSort("status")}
                  data-testid="button-sort-status"
                >
                  Status
                  <SortIcon field="status" />
                </Button>
              </TableHead>
              <TableHead className="min-w-[200px]">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-xs font-semibold uppercase tracking-wide hover-elevate"
                  onClick={() => handleSort("clubName")}
                  data-testid="button-sort-clubname"
                >
                  Club Name
                  <SortIcon field="clubName" />
                </Button>
              </TableHead>
              <TableHead className="w-[140px]">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-xs font-semibold uppercase tracking-wide hover-elevate"
                  onClick={() => handleSort("botUid")}
                  data-testid="button-sort-botuid"
                >
                  Bot UID
                  <SortIcon field="botUid" />
                </Button>
              </TableHead>
              <TableHead className="w-[100px] text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-xs font-semibold uppercase tracking-wide hover-elevate ml-auto"
                  onClick={() => handleSort("clubCode")}
                  data-testid="button-sort-clubcode"
                >
                  Club Code
                  <SortIcon field="clubCode" />
                </Button>
              </TableHead>
              <TableHead className="w-[160px]">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-xs font-semibold uppercase tracking-wide hover-elevate"
                  onClick={() => handleSort("lastConnected")}
                  data-testid="button-sort-lastconnected"
                >
                  Last Connected
                  <SortIcon field="lastConnected" />
                </Button>
              </TableHead>
              <TableHead className="w-[60px] text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-1 text-xs font-semibold uppercase tracking-wide hover-elevate ml-auto"
                  onClick={() => handleSort("connectionCount")}
                  data-testid="button-sort-connections"
                >
                  Conn
                  <SortIcon field="connectionCount" />
                </Button>
              </TableHead>
              <TableHead className="w-[70px]">
                <div className="h-8 px-2 text-xs font-semibold uppercase tracking-wide flex items-center">
                  ID Token
                </div>
              </TableHead>
              <TableHead className="w-[60px]">
                <div className="h-8 px-2 text-xs font-semibold uppercase tracking-wide flex items-center">
                  Active
                </div>
              </TableHead>
              <TableHead className="w-[70px]">
                <div className="h-8 px-2 text-xs font-semibold uppercase tracking-wide flex items-center">
                  Action
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  No bot connections found
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((bot) => (
                <TableRow
                  key={bot.id}
                  className="hover-elevate"
                  data-testid={`row-bot-${bot.id}`}
                >
                  <TableCell>
                    <StatusBadge
                      status={bot.status}
                      hasError={!!bot.lastError}
                    />
                  </TableCell>
                  <TableCell className="font-medium" data-testid={`text-clubname-${bot.id}`}>
                    {bot.clubName}
                  </TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground" data-testid={`text-botuid-${bot.id}`}>
                    {truncateUid(bot.botUid)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm" data-testid={`text-clubcode-${bot.id}`}>
                    {bot.clubCode}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground" data-testid={`text-lastconnected-${bot.id}`}>
                    {formatDate(bot.lastConnected)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm" data-testid={`text-connectioncount-${bot.id}`}>
                    {bot.connectionCount.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant={hasCredentials(bot) ? "default" : "outline"}
                            size="sm"
                            className="h-8 w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              openTokenDialog(bot);
                            }}
                          >
                            {hasCredentials(bot) ? (
                              <KeyRound className="w-4 h-4" />
                            ) : (
                              <Key className="w-4 h-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {hasCredentials(bot) ? "ID credentials stored" : "Add ID credentials"}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={Boolean(bot.isActive)}
                      onCheckedChange={() => handleToggleActive(bot)}
                      disabled={updatingIds.has(bot.id)}
                    />
                  </TableCell>
                  <TableCell>
                    {bot.domain ? (
                      <a
                        href={formatDomainUrl(bot.domain) || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 w-full"
                        >
                          Panel
                        </Button>
                      </a>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-full"
                        disabled
                      >
                        Panel
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {selectedBot && (
        <IdTokenDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          botId={selectedBot.id}
          clubName={selectedBot.clubName}
          existingTokens={{
            accessToken: selectedBot.accessToken,
            duid: selectedBot.duid,
            idfa: selectedBot.idfa,
            tokenName: selectedBot.tokenName,
            snuid: selectedBot.snuid,
            email: selectedBot.email,
            deviceToken: selectedBot.deviceToken,
          }}
        />
      )}
    </div>
  );
}