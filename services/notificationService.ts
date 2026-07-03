// Powered by OnSpace.AI
import { Platform } from 'react-native';
import { Bill } from '@/constants/mockData';

function notifIdFor(billId: string, offset: number) {
  return `bill_${billId}_${offset}d`;
}

function ordinal(n: number): string {
  if (n >= 11 && n <= 13) return 'th';
  switch (n % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

function getNextDueDate(dueDay: number): Date | null {
  const now = new Date();
  const today = now.getDate();
  const year = now.getFullYear();
  const month = now.getMonth();
  let target: Date;
  if (dueDay >= today) {
    target = new Date(year, month, dueDay, 9, 0, 0);
  } else {
    target = new Date(year, month + 1, dueDay, 9, 0, 0);
  }
  if (target.getTime() <= Date.now()) return null;
  return target;
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const Notifications = await import('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleBillNotifications(bill: Bill): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    const granted = await requestNotificationPermissions();
    if (!granted) return;

    await cancelBillNotifications(bill.id);

    const dueDate = getNextDueDate(bill.dueDay);
    if (!dueDate) return;

    const offsets = [3, 1];
    for (const offset of offsets) {
      const triggerDate = new Date(dueDate.getTime() - offset * 24 * 60 * 60 * 1000);
      if (triggerDate.getTime() <= Date.now()) continue;

      await Notifications.scheduleNotificationAsync({
        identifier: notifIdFor(bill.id, offset),
        content: {
          title: offset === 1 ? 'Bill Due Tomorrow' : `Bill Due in ${offset} Days`,
          body: `${bill.name} — $${bill.amount.toFixed(2)} is due on the ${bill.dueDay}${ordinal(bill.dueDay)}.`,
          data: { billId: bill.id },
          sound: true,
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
      });
    }
  } catch {
    // Silently fail — notifications not critical
  }
}

export async function cancelBillNotifications(billId: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    for (const offset of [3, 1]) {
      try {
        await Notifications.cancelScheduledNotificationAsync(notifIdFor(billId, offset));
      } catch {
        // Ignore if not found
      }
    }
  } catch {
    // Silently fail
  }
}

export async function sendTestNotification(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const Notifications = await import('expo-notifications');
    const granted = await requestNotificationPermissions();
    if (!granted) return false;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Test Notification',
        body: 'Bill reminders are working! You will be alerted 3 days and 1 day before each bill is due.',
        sound: true,
      },
      trigger: null,
    });
    return true;
  } catch {
    return false;
  }
}

export async function scheduleAllBillNotifications(bills: Bill[]): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const granted = await requestNotificationPermissions();
    if (!granted) return;
    for (const bill of bills) {
      if (!bill.isPaid) {
        await scheduleBillNotifications(bill);
      }
    }
  } catch {
    // Silently fail
  }
}
