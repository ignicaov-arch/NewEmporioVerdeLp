export interface StoreStatus {
  readonly isOpen: boolean;
  readonly label: string;
  readonly detail: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6
};

function getSaoPauloClock(date: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(date);

  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
  const hourNum = Number(parts.find((p) => p.type === 'hour')?.value || '0') % 24;
  const minNum = Number(parts.find((p) => p.type === 'minute')?.value || '0');
  return {
    day: WEEKDAY_MAP[weekdayStr] ?? 1,
    minutes: hourNum * 60 + minNum
  };
}

export function getStoreStatus(now: Date = new Date()): StoreStatus {
  const { day, minutes } = getSaoPauloClock(now);
  const openAt = 8 * 60;

  if (day >= 1 && day <= 5) {
    const closeAt = 18 * 60;
    if (minutes >= openAt && minutes < closeAt) {
      return { isOpen: true, label: 'Aberto agora', detail: 'Atendimento até 18:00' };
    }
    if (minutes < openAt) {
      return { isOpen: false, label: 'Abre às 08:00', detail: 'Horário de hoje: 08:00 às 18:00' };
    }
    const nextDay = day === 5 ? 'sábado às 08:00' : 'amanhã às 08:00';
    return { isOpen: false, label: 'Fechado agora', detail: `Reabre ${nextDay}` };
  }

  if (day === 6) {
    const satClose = 12 * 60;
    if (minutes >= openAt && minutes < satClose) {
      return { isOpen: true, label: 'Aberto agora', detail: 'Sábado até 12:00' };
    }
    if (minutes < openAt) {
      return { isOpen: false, label: 'Abre às 08:00', detail: 'Horário de sábado: 08:00 às 12:00' };
    }
    return { isOpen: false, label: 'Fechado agora', detail: 'Reabre segunda às 08:00' };
  }

  return { isOpen: false, label: 'Fechado aos domingos', detail: 'Reabre segunda às 08:00' };
}
