export interface SessionWindow {
  name: string;
  openHour: number;   // Windhoek local hour
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  color: string;      // Tailwind/hex for UI
}

export const SESSIONS: SessionWindow[] = [
  { name: "London Open",        openHour: 9,  openMinute: 0,
    closeHour: 12, closeMinute: 0,  color: "#3B82F6" },
  { name: "New York Open",      openHour: 15, openMinute: 30,
    closeHour: 22, closeMinute: 0,  color: "#10B981" },
  { name: "Peak Overlap",       openHour: 15, openMinute: 30,
    closeHour: 18, closeMinute: 30, color: "#F59E0B" },
];

export const ORB_SESSION = {
  startHour: 15,
  startMinute: 30,
  durationMinutes: 15,   // ORB bracket window
};
