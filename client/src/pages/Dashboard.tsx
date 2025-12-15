import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, CheckCircle, TrendingUp, AlertTriangle } from "lucide-react";
import StatsCard from "@/components/StatsCard";
import SearchBar from "@/components/SearchBar";
import BotConnectionTable, { BotConnectionData } from "@/components/BotConnectionTable";
import ThemeToggle from "@/components/ThemeToggle";
import { Skeleton } from "@/components/ui/skeleton";
import { queryClient } from "@/lib/queryClient";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const buildQueryKey = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (statusFilter !== 'all') params.append('status', statusFilter);
    const queryString = params.toString();
    return queryString ? `/api/bot-connections?${queryString}` : '/api/bot-connections';
  };

  const { data: rawData, isLoading, error, refetch } = useQuery<BotConnectionData[]>({
    queryKey: [buildQueryKey()],
  });

  const botConnections = rawData?.map((item: any) => ({
    ...item,
    lastConnected: item.lastConnected ? new Date(item.lastConnected) : null,
    lastDisconnected: item.lastDisconnected ? new Date(item.lastDisconnected) : null,
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  }));

  const stats = {
    totalBots: botConnections?.length || 0,
    connected: botConnections?.filter((b) => b.status === "connected").length || 0,
    totalConnections: botConnections?.reduce((sum, b) => sum + b.connectionCount, 0) || 0,
    errorRate: botConnections && botConnections.length > 0
      ? (
          (botConnections.reduce((sum, b) => sum + b.errorCount, 0) /
            Math.max(botConnections.reduce((sum, b) => sum + b.connectionCount, 0), 1)) *
          100
        ).toFixed(1)
      : "0.0",
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: [buildQueryKey()] });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-destructive mb-2">Error Loading Data</h2>
          <p className="text-muted-foreground mb-4">
            {error instanceof Error ? error.message : 'Failed to fetch bot connections'}
          </p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover-elevate"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">
              Bot Connection Monitor
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time WebSocket connection tracking and analytics
            </p>
          </div>
          <ThemeToggle />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-[120px] rounded-md" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              icon={Activity}
              label="Total Bots"
              value={stats.totalBots}
            />
            <StatsCard
              icon={CheckCircle}
              label="Connected"
              value={stats.connected}
              trend={`${stats.totalBots - stats.connected} offline`}
            />
            <StatsCard
              icon={TrendingUp}
              label="Total Connections"
              value={stats.totalConnections.toLocaleString()}
            />
            <StatsCard
              icon={AlertTriangle}
              label="Error Rate"
              value={`${stats.errorRate}%`}
            />
          </div>
        )}

        <div className="mb-6">
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </div>

        {isLoading ? (
          <div className="border rounded-md p-8">
            <Skeleton className="h-[400px] w-full" />
          </div>
        ) : (
          <BotConnectionTable data={botConnections || []} />
        )}
      </div>
    </div>
  );
}
