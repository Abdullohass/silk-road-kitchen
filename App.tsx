import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MENU_ITEMS } from './src/data/mockData';
import { Booking, MenuItem, OrderItem } from './src/models/types';
import {
  calculateKitchenStartTime,
  calculatePreOrderTotal,
  findFreeTable,
  suggestAlternativeTimes,
} from './src/services/bookingService';

type Screen = 'home' | 'menu' | 'dish' | 'book' | 'preorder' | 'confirmed' | 'bookings';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [category, setCategory] = useState<'All' | 'Plov' | 'Salads' | 'Drinks'>('All');
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [dishQty, setDishQty] = useState(1);

  const [date, setDate] = useState('2026-12-18');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState(4);
  const [bookingError, setBookingError] = useState('');
  const [altTimes, setAltTimes] = useState<string[]>([]);

  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);

  const filteredMenu =
    category === 'All' ? MENU_ITEMS : MENU_ITEMS.filter((m) => m.category === category);

  const addDishToOrder = (item: MenuItem, qty: number) => {
    setOrderItems((prev) => {
      const idx = prev.findIndex((i) => i.menuItem.id === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
        return copy;
      }
      return [...prev, { menuItem: item, quantity: qty }];
    });
    setDishQty(1);
    setScreen('menu');
  };

  const updateOrderQty = (id: string, delta: number) => {
    setOrderItems((prev) =>
      prev
        .map((i) => (i.menuItem.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleCheckAvailability = () => {
    const freeTable = findFreeTable(date, time, guests, bookings);
    if (freeTable) {
      setBookingError('');
      setAltTimes([]);
      setScreen('preorder');
    } else {
      setBookingError('No free table at this time. Choose another slot:');
      setAltTimes(suggestAlternativeTimes(date, guests, bookings));
    }
  };

  const handleConfirmBooking = () => {
    const freeTable = findFreeTable(date, time, guests, bookings);
    const tableNum = freeTable ? freeTable.number : 2;
    const newBooking: Booking = {
      id: `SRK-${101 + bookings.length}`,
      customer: { name: 'Guest', phone: '+998 90 000 00 00' },
      tableNumber: tableNum,
      date,
      time,
      guests,
      status: 'confirmed',
      preOrder: orderItems.length > 0 ? { items: orderItems, pickupTime: time } : undefined,
    };
    setBookings((prev) => [newBooking, ...prev]);
    setLastBooking(newBooking);
    setOrderItems([]);
    setScreen('confirmed');
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
    );
  };

  const totalUzs = calculatePreOrderTotal({ items: orderItems, pickupTime: time });
  const kitchenStart =
    orderItems.length > 0
      ? calculateKitchenStartTime({ items: orderItems, pickupTime: time })
      : time;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        {screen === 'home' && (
          <View>
            <Text style={styles.title}>Silk Road Kitchen</Text>
            <View style={styles.photoBox}>
              <Text style={styles.photoText}>Restaurant Photo</Text>
            </View>
            <Text style={styles.subtitle}>Open daily 11:00–23:00</Text>
            <Text style={styles.bodyText}>
              Busy family restaurant in Tashkent. Book a table and pre-order plov so it is ready when you arrive.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setScreen('book')}>
              <Text style={styles.primaryBtnText}>Book a table</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setScreen('menu')}>
              <Text style={styles.secondaryBtnText}>View menu</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'menu' && (
          <View>
            <Text style={styles.title}>Menu</Text>
            <View style={styles.row}>
              {(['All', 'Plov', 'Salads', 'Drinks'] as const).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={category === cat ? styles.chipTextActive : styles.chipText}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {filteredMenu.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                onPress={() => {
                  setSelectedDish(item);
                  setDishQty(1);
                  setScreen('dish');
                }}
              >
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardMeta}>
                  {item.priceUzs.toLocaleString()} UZS · {item.prepTimeMin} min
                </Text>
              </TouchableOpacity>
            ))}
            {orderItems.length > 0 && (
              <TouchableOpacity style={styles.primaryBtn} onPress={() => setScreen('preorder')}>
                <Text style={styles.primaryBtnText}>
                  Go to Pre-order ({orderItems.reduce((s, i) => s + i.quantity, 0)})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {screen === 'dish' && selectedDish && (
          <View>
            <Text style={styles.title}>{selectedDish.name}</Text>
            <View style={styles.photoBox}>
              <Text style={styles.photoText}>{selectedDish.name}</Text>
            </View>
            <Text style={styles.subtitle}>
              {selectedDish.priceUzs.toLocaleString()} UZS · {selectedDish.prepTimeMin} min
            </Text>
            <Text style={styles.bodyText}>{selectedDish.description}</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setDishQty((q) => Math.max(1, q - 1))}
              >
                <Text style={styles.qtyBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{dishQty}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => setDishQty((q) => q + 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => addDishToOrder(selectedDish, dishQty)}
            >
              <Text style={styles.primaryBtnText}>Add to pre-order</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setScreen('menu')}>
              <Text style={styles.secondaryBtnText}>Back to menu</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'book' && (
          <View>
            <Text style={styles.title}>Book a table</Text>
            <Text style={styles.label}>Date</Text>
            <View style={styles.row}>
              {['2026-12-18', '2026-12-19', '2026-12-20'].map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, date === d && styles.chipActive]}
                  onPress={() => setDate(d)}
                >
                  <Text style={date === d ? styles.chipTextActive : styles.chipText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Time</Text>
            <View style={styles.row}>
              {['18:00', '19:00', '20:00'].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.chip, time === t && styles.chipActive]}
                  onPress={() => setTime(t)}
                >
                  <Text style={time === t ? styles.chipTextActive : styles.chipText}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Guests</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setGuests((g) => Math.max(1, g - 1))}
              >
                <Text style={styles.qtyBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{guests}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setGuests((g) => Math.min(8, g + 1))}
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            {bookingError !== '' && (
              <View>
                <Text style={styles.errorText}>{bookingError}</Text>
                <View style={styles.row}>
                  {altTimes.map((t) => (
                    <TouchableOpacity key={t} style={styles.chip} onPress={() => setTime(t)}>
                      <Text style={styles.chipText}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            <TouchableOpacity style={styles.primaryBtn} onPress={handleCheckAvailability}>
              <Text style={styles.primaryBtnText}>Check availability & Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'preorder' && (
          <View>
            <Text style={styles.title}>Pre-order</Text>
            <Text style={styles.bodyText}>
              Booking: {date} at {time} · {guests} guests
            </Text>
            {orderItems.length === 0 ? (
              <Text style={styles.bodyText}>No dishes added yet.</Text>
            ) : (
              orderItems.map((item) => (
                <View key={item.menuItem.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{item.menuItem.name}</Text>
                  <Text style={styles.cardMeta}>
                    {(item.menuItem.priceUzs * item.quantity).toLocaleString()} UZS
                  </Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity
                      style={styles.qtyBtnSmall}
                      onPress={() => updateOrderQty(item.menuItem.id, -1)}
                    >
                      <Text style={styles.qtyBtnText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyValue}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtnSmall}
                      onPress={() => updateOrderQty(item.menuItem.id, 1)}
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setScreen('menu')}>
              <Text style={styles.secondaryBtnText}>+ Add dishes from Menu</Text>
            </TouchableOpacity>
            <Text style={styles.totalText}>Total: {totalUzs.toLocaleString()} UZS</Text>
            {orderItems.length > 0 && (
              <Text style={styles.bodyText}>Kitchen must start cooking at: {kitchenStart}</Text>
            )}
            <TouchableOpacity style={styles.primaryBtn} onPress={handleConfirmBooking}>
              <Text style={styles.primaryBtnText}>Confirm booking</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'confirmed' && lastBooking && (
          <View>
            <Text style={styles.title}>Booking Confirmed!</Text>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>#{lastBooking.id}</Text>
              <Text style={styles.bodyText}>
                Table {lastBooking.tableNumber} · {lastBooking.date} at {lastBooking.time}
              </Text>
              <Text style={styles.bodyText}>{lastBooking.guests} guests</Text>
              <Text style={styles.cardMeta}>Status: {lastBooking.status}</Text>
            </View>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setScreen('bookings')}>
              <Text style={styles.primaryBtnText}>View My bookings</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'bookings' && (
          <View>
            <Text style={styles.title}>My bookings</Text>
            {bookings.length === 0 ? (
              <Text style={styles.bodyText}>You have no bookings yet.</Text>
            ) : (
              bookings.map((b) => (
                <View key={b.id} style={styles.card}>
                  <Text style={styles.cardTitle}>
                    #{b.id} — {b.status.toUpperCase()}
                  </Text>
                  <Text style={styles.bodyText}>
                    {b.date} at {b.time} · Table {b.tableNumber} · {b.guests} guests
                  </Text>
                  {b.status !== 'cancelled' && (
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => handleCancelBooking(b.id)}
                    >
                      <Text style={styles.cancelBtnText}>Cancel booking</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => setScreen('home')}>
          <Text style={[styles.tabText, screen === 'home' && styles.tabTextActive]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setScreen('menu')}>
          <Text style={[styles.tabText, screen === 'menu' && styles.tabTextActive]}>Menu</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setScreen('bookings')}>
          <Text style={[styles.tabText, screen === 'bookings' && styles.tabTextActive]}>
            Bookings
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 14, color: '#111827' },
  subtitle: { fontSize: 18, fontWeight: '600', marginBottom: 10, color: '#374151' },
  label: { fontSize: 16, fontWeight: '600', marginTop: 12, marginBottom: 6, color: '#111827' },
  bodyText: { fontSize: 16, lineHeight: 22, color: '#4b5563', marginBottom: 14 },
  photoBox: {
    height: 180,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  photoText: { fontSize: 16, color: '#6b7280' },
  primaryBtn: {
    minHeight: 56,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingHorizontal: 16,
  },
  primaryBtnText: { fontSize: 18, fontWeight: '600', color: '#ffffff' },
  secondaryBtn: {
    minHeight: 56,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingHorizontal: 16,
  },
  secondaryBtnText: { fontSize: 18, fontWeight: '600', color: '#111827' },
  cancelBtn: {
    minHeight: 48,
    backgroundColor: '#fee2e2',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  cancelBtnText: { fontSize: 16, fontWeight: '600', color: '#991b1b' },
  card: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#fafafa',
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  cardMeta: { fontSize: 15, color: '#4b5563', marginTop: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  chipActive: { backgroundColor: '#1f2937', borderColor: '#1f2937' },
  chipText: { fontSize: 15, color: '#111827' },
  chipTextActive: { fontSize: 15, color: '#ffffff', fontWeight: '600' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 12 },
  qtyBtn: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnSmall: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { fontSize: 22, fontWeight: '700', color: '#111827' },
  qtyValue: { fontSize: 20, fontWeight: '700', color: '#111827', minWidth: 24, textAlign: 'center' },
  totalText: { fontSize: 20, fontWeight: '700', color: '#111827', marginTop: 12, marginBottom: 4 },
  errorText: { fontSize: 15, color: '#b91c1c', marginBottom: 8 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 40 },
  tabText: { fontSize: 16, color: '#6b7280' },
  tabTextActive: { color: '#111827', fontWeight: '700' },
});
