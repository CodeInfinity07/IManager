import StatsCard from '../StatsCard';
import { Activity, CheckCircle, TrendingUp, AlertTriangle } from 'lucide-react';

export default function StatsCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-8">
      <StatsCard icon={Activity} label="Total Bots" value="124" />
      <StatsCard icon={CheckCircle} label="Connected" value="98" trend="+5 from yesterday" />
      <StatsCard icon={TrendingUp} label="Total Connections" value="1,247" />
      <StatsCard icon={AlertTriangle} label="Error Rate" value="0.8%" trend="-0.2% from average" />
    </div>
  );
}
