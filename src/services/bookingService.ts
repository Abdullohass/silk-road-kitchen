import { Booking, OrderItem, PreOrder, Table } from '../models/types';
import { TABLES } from '../data/mockData';

export function calculateOrderItemSubtotal(item: OrderItem): number {
  return item.menuItem.priceUzs * item.quantity;
}

export function calculatePreOrderTotal(preOrder: PreOrder): number {
  return preOrder.items.reduce((sum, item) => sum + calculateOrderItemSubtotal(item), 0);
}

export function calculateKitchenStartTime(preOrder: PreOrder): string {
  const maxPrep = preOrder.items.reduce(
    (max, item) => Math.max(max, item.menuItem.prepTimeMin),
    0
  );
  const [h, m] = preOrder.pickupTime.split(':').map(Number);
  const totalMinutes = h * 60 + m - maxPrep;
  const startH = Math.floor((((totalMinutes % 1440) + 1440) % 1440) / 60);
  const startM = ((totalMinutes % 60) + 60) % 60;
  return `${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}`;
}

export function isTableFree(
  table: Table,
  date: string,
  time: string,
  bookings: Booking[]
): boolean {
  return !bookings.some(
    (b) =>
      b.status !== 'cancelled' &&
      b.tableNumber === table.number &&
      b.date === date &&
      b.time === time
  );
}

export function findFreeTable(
  date: string,
  time: string,
  guests: number,
  bookings: Booking[]
): Table | null {
  const suitable = TABLES.filter((t) => t.seats >= guests).sort((a, b) => a.seats - b.seats);
  for (const table of suitable) {
    if (isTableFree(table, date, time, bookings)) {
      return table;
    }
  }
  return null;
}

export function suggestAlternativeTimes(
  date: string,
  guests: number,
  bookings: Booking[],
  slots: string[] = ['17:30', '18:00', '19:30', '20:00', '20:30', '21:00']
): string[] {
  return slots.filter((slot) => findFreeTable(date, slot, guests, bookings) !== null);
}
