import BotConnectionTable from '../BotConnectionTable';

//todo: remove mock functionality
const mockData = [
  {
    id: 1,
    botUid: "68fd2834c51e6f00011183cb",
    clubCode: "9414779",
    clubName: "Pirates",
    status: "connected",
    message: "WebSocket connection established",
    ipAddress: "94.72.106.77",
    lastConnected: new Date("2025-11-15T08:46:50"),
    lastDisconnected: new Date("2025-11-15T07:53:50"),
    lastError: null,
    createdAt: new Date("2025-11-14T12:09:00"),
    updatedAt: new Date("2025-11-15T08:46:50"),
    connectionCount: 5,
    disconnectionCount: 7,
    errorCount: 0,
  },
  {
    id: 13,
    botUid: "67ed36fceca2220001df07e7",
    clubCode: "9986823",
    clubName: "✅FAQEER🔥LOG ✅",
    status: "disconnected",
    message: "Socket closed normally",
    ipAddress: "161.97.92.231",
    lastConnected: new Date("2025-11-15T11:45:50"),
    lastDisconnected: new Date("2025-11-16T09:16:44"),
    lastError: null,
    createdAt: new Date("2025-11-15T11:43:42"),
    updatedAt: new Date("2025-11-16T09:16:44"),
    connectionCount: 2,
    disconnectionCount: 3,
    errorCount: 0,
  },
  {
    id: 17,
    botUid: "0e668594014c38bc982b6aaf11bc241b0c2bab698e6729d0975b982110c9dc4f9fce6d555afe1bdd",
    clubCode: "9930213",
    clubName: "𝐑𝐀𝐉𝐘𝐀 𝐃𝐀 𝐃𝐄𝐑𝐀",
    status: "connected",
    message: "WebSocket connection established",
    ipAddress: "94.72.106.77",
    lastConnected: new Date("2025-11-15T19:59:08"),
    lastDisconnected: new Date("2025-11-15T18:47:59"),
    lastError: null,
    createdAt: new Date("2025-11-15T17:51:49"),
    updatedAt: new Date("2025-11-15T19:59:07"),
    connectionCount: 2,
    disconnectionCount: 1,
    errorCount: 0,
  },
];

export default function BotConnectionTableExample() {
  return (
    <div className="p-8">
      <BotConnectionTable data={mockData} />
    </div>
  );
}
