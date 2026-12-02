import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  SafeAreaView,
  StatusBar,
  Platform,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- Types & Constants ---
type ScreenMode = 'star' | 'calendar';
type TabType = 'calendar' | 'holidays' | 'notes';
type HolidayType = 'public' | 'special';
type HolidayFilter = 'all' | HolidayType;

interface TabItem {
  id: TabType;
  label: string;
}

interface FilterItem {
  id: HolidayFilter;
  label: string;
}

interface HolidayItem {
  date: string; // YYYY-MM-DD
  title: string;
  type: HolidayType;
}

interface AdventGift {
  no: string;
  name: string;
  note: string;
}

interface CalendarCell {
  day: number | null;
  dateKey: string | null;
}

const NOTES_URL = 'https://calendar-2027-5orocm745-repair-guard1.vercel.app/';
const STORAGE_KEY = 'dior_atelier_calendar_notes_2027';

// ตัวเลขบนดาว (ปรับรายชื่อหรือพิกัดเพิ่มได้ตามต้องการ)
const STAR_DAYS: Array<{ day: number; x: number; y: number }> = [
  { day: 18, x: 50, y: 16 },
  { day: 20, x: 50, y: 26 },
  { day: 6, x: 50, y: 38 },
  { day: 26, x: 24, y: 48 },
  { day: 11, x: 36, y: 48 },
  { day: 1, x: 45, y: 48 },
  { day: 9, x: 55, y: 48 },
  { day: 12, x: 64, y: 48 },
  { day: 19, x: 76, y: 49 },
  { day: 2, x: 32, y: 56 },
  { day: 30, x: 43, y: 56 },
  { day: 27, x: 57, y: 56 },
  { day: 25, x: 64, y: 56 },
  { day: 5, x: 29, y: 62 },
  { day: 17, x: 35, y: 63 },
  { day: 14, x: 43, y: 63 },
  { day: 23, x: 57, y: 63 },
  { day: 28, x: 63, y: 63 },
  { day: 16, x: 68, y: 62 },
  { day: 8, x: 36, y: 71 },
  { day: 4, x: 61, y: 71 },
  { day: 21, x: 34, y: 77 },
  { day: 24, x: 62, y: 77 },
  { day: 13, x: 53, y: 80 },
  { day: 22, x: 33, y: 86 },
  { day: 31, x: 41, y: 86 },
  { day: 3, x: 49, y: 85 },
  { day: 15, x: 57, y: 86 },
  { day: 7, x: 64, y: 86 },
  { day: 29, x: 35, y: 95 },
  { day: 10, x: 63, y: 95 },
];

// วันปัจจุบันอ้างอิงตามบริบท (26 พฤศจิกายน 2026)
const TODAY_YEAR = 2026;
const TODAY_MONTH = 10; // 0-indexed (10 = พฤศจิกายน)
const TODAY_KEY = '2026-11-26';

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

const WEEKDAYS_SHORT = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const WEEKDAYS_FULL = [
  'วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ',
  'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์',
];

const HOLIDAYS: HolidayItem[] = [
  { date: '2026-11-26', title: 'Atelier Launch · 30 Avenue Montaigne', type: 'special' },
  { date: '2026-12-05', title: 'วันคล้ายวันพระบรมราชสมภพ ร.9 / วันพ่อแห่งชาติ', type: 'public' },
  { date: '2026-12-10', title: 'วันรัฐธรรมนูญ', type: 'public' },
  { date: '2026-12-25', title: 'Christmas Day · The Sweet Atelier', type: 'special' },
  { date: '2026-12-31', title: 'วันสิ้นปี (New Year’s Eve)', type: 'public' },
  { date: '2027-01-01', title: 'วันขึ้นปีใหม่ (New Year’s Day)', type: 'public' },
  { date: '2027-02-06', title: 'วันตรุษจีน (Chinese New Year)', type: 'special' },
  { date: '2027-02-14', title: 'วันวาเลนไทน์ (Valentine’s Day)', type: 'special' },
  { date: '2027-02-21', title: 'วันมาฆบูชา', type: 'public' },
  { date: '2027-03-08', title: 'วันสตรีสากล (International Women’s Day)', type: 'special' },
  { date: '2027-04-06', title: 'วันจักรี', type: 'public' },
  { date: '2027-04-13', title: 'วันสงกรานต์', type: 'public' },
  { date: '2027-04-14', title: 'วันสงกรานต์ / วันครอบครัว', type: 'public' },
  { date: '2027-04-15', title: 'วันสงกรานต์', type: 'public' },
  { date: '2027-05-01', title: 'วันแรงงานแห่งชาติ', type: 'public' },
  { date: '2027-05-04', title: 'วันฉัตรมงคล', type: 'public' },
  { date: '2027-05-20', title: 'วันวิสาขบูชา', type: 'public' },
  { date: '2027-06-03', title: 'วันเฉลิมพระชนมพรรษา สมเด็จพระนางเจ้าฯ พระบรมราชินี', type: 'public' },
  { date: '2027-07-19', title: 'วันอาสาฬหบูชา', type: 'public' },
  { date: '2027-07-20', title: 'วันเข้าพรรษา', type: 'public' },
  { date: '2027-07-28', title: 'วันเฉลิมพระชนมพรรษา พระบาทสมเด็จพระเจ้าอยู่หัว', type: 'public' },
  { date: '2027-08-12', title: 'วันเฉลิมพระชนมพรรษา พระบรมราชชนนีพันปีหลวง / วันแม่แห่งชาติ', type: 'public' },
  { date: '2027-10-13', title: 'วันนวมินทรมหาราช', type: 'public' },
  { date: '2027-10-23', title: 'วันปิยมหาราช', type: 'public' },
  { date: '2027-12-05', title: 'วันพ่อแห่งชาติ', type: 'public' },
  { date: '2027-12-10', title: 'วันรัฐธรรมนูญ', type: 'public' },
  { date: '2027-12-25', title: 'Christmas Day · Holiday Edition', type: 'special' },
  { date: '2027-12-31', title: 'วันสิ้นปี', type: 'public' },
];

const FILTER_ITEMS: FilterItem[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'public', label: 'วันหยุดราชการ' },
  { id: 'special', label: 'วันสำคัญพิเศษ' },
];

const ADVENT_GIFTS: AdventGift[] = [
  { no: '01', name: 'J’adore L’Or Essence de Parfum', note: 'ความเปล่งประกายแห่งดอกไม้สีทองสำหรับเช้าวันใหม่' },
  { no: '02', name: 'Bois des Rêves Scented Candle', note: 'กลิ่นไม้หอมอบอุ่นและแสงเทียนแห่ง 30 Montaigne' },
  { no: '03', name: 'Miss Dior Blooming Bouquet', note: 'ความอ่อนโยนละมุนละไมในทุกก้าวที่เริ่มต้น' },
  { no: '04', name: 'Rouge Dior 999 Velvet', note: 'ความมั่นใจคลาสสิกเหนือกาลเวลา' },
  { no: '05', name: 'Dior Addict Lip Glow Oil', note: 'ความสดใสเปล่งปลั่งตลอดทั้งวัน' },
  { no: '06', name: 'Capture Totale Le Sérum', note: 'พลังแห่งการฟื้นบำรุงและความสมดุล' },
  { no: '07', name: 'Gris Dior Eau de Parfum', note: 'เสน่ห์ลึกลับสุขุมในโทนสีเทาอันเป็นเอกลักษณ์' },
  { no: '08', name: 'Dior Prestige La Micro-Huile de Rose', note: 'ความประณีตดุจกลีบกุหลาบกรองวิลล์' },
  { no: '09', name: 'Sauvage Eau de Parfum', note: 'ความอิสระและความคมชัดในทุกการตัดสินใจ' },
  { no: '10', name: 'Dior Vernis 999 Rouge', note: 'รายละเอียดเล็กๆ ที่เติมเต็มความสมบูรณ์แบบ' },
  { no: '11', name: 'Dior Délice Gingerbread Candle', note: 'ความอบอุ่นของซินนามอน น้ำผึ้ง และวานิลลา' },
  { no: '12', name: 'Étoile Dorée Atelier Charm', note: 'ดวงดาวนำทางแห่งความโชคดีของเมซง' },
];

const formatDateKey = (year: number, month: number, day: number): string => {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

const parseDateKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
};

const THEMES = {
  light: {
    bg: '#FFFFFF',
    surface: '#FAFAFA',
    card: '#FFFFFF',
    subtleCard: '#F7F6F2',
    textPrimary: '#1C1B1A',
    textSecondary: '#6E6A63',
    textMuted: '#9E9990',
    gold: '#C5A059',
    goldSoft: 'rgba(197, 160, 89, 0.14)',
    border: '#EAE6DF',
    sunday: '#B85D43',
    holiday: '#A67C37',
    selectedBg: '#1C1B1A',
    selectedText: '#FFFFFF',
  },
  dark: {
    bg: '#121110',
    surface: '#1A1816',
    card: '#1E1C1A',
    subtleCard: '#25221F',
    textPrimary: '#F5F2EB',
    textSecondary: '#B3ACA0',
    textMuted: '#787268',
    gold: '#D4B26A',
    goldSoft: 'rgba(212, 178, 106, 0.16)',
    border: '#2E2A25',
    sunday: '#E07A5F',
    holiday: '#E5C17B',
    selectedBg: '#D4B26A',
    selectedText: '#121110',
  },
};

function StarHomeScreen({
  onSelectDay,
  onOpenCalendar,
}: {
  onSelectDay: (day: number) => void;
  onOpenCalendar: () => void;
}) {
  return (
    <SafeAreaView style={starStyles.container}>
      <View style={starStyles.header}>
        <View>
          <Text style={starStyles.title}>ÉTOILE</Text>
          <Text style={starStyles.subtitle}>บ้านดาว · แตะเลขเพื่อเปิดวันนั้น</Text>
        </View>
        <TouchableOpacity style={starStyles.calendarBtn} onPress={onOpenCalendar}>
          <Text style={starStyles.calendarBtnText}>สมุดปฏิทิน</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={starStyles.scrollBody}>
        <View style={starStyles.starBox}>
          <View style={starStyles.centerCircle}>
            <Text style={starStyles.centerLabel}>ÉTOILE</Text>
          </View>

          {STAR_DAYS.map(({ day, x, y }) => (
            <TouchableOpacity
              key={day}
              onPress={() => onSelectDay(day)}
              style={[
                starStyles.dayNode,
                { left: `${x}%`, top: `${y}%` },
              ]}
            >
              <Text style={starStyles.dayNodeText}>{day}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  // ตั้งค่าเริ่มต้นเป็นหน้าดาว ('star') แทนหน้าปฏิทิน
  const [screenMode, setScreenMode] = useState<ScreenMode>('star');

  const [isDark, setIsDark] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('calendar');

  const [viewYear, setViewYear] = useState(2027);
  const [viewMonth, setViewMonth] = useState(2);
  const [selectedDateKey, setSelectedDateKey] = useState('2027-03-01');

  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [draftNote, setDraftNote] = useState('');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [holidayFilter, setHolidayFilter] = useState<HolidayFilter>('all');

  const theme = isDark ? THEMES.dark : THEMES.light;

  const handleOpenNoteByDay = (day: number) => {
    const targetUrl = `${NOTES_URL}?day=${day}`;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.href = targetUrl;
      return;
    }
    Linking.openURL(targetUrl);
  };

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setNotesMap(JSON.parse(saved));
        }
      } catch (e) {
        console.warn('Failed to load notes:', e);
      }
    })();
  }, []);

  useEffect(() => {
    setDraftNote(notesMap[selectedDateKey] || '');
    setIsEditingNote(false);
  }, [selectedDateKey, notesMap]);

  if (screenMode === 'star') {
    return (
      <StarHomeScreen
        onSelectDay={handleOpenNoteByDay}
        onOpenCalendar={() => setScreenMode('calendar')}
      />
    );
  }

  const saveNote = async () => {
    const trimmed = draftNote.trim();
    const updated = { ...notesMap };
    if (trimmed) {
      updated[selectedDateKey] = trimmed;
    } else {
      delete updated[selectedDateKey];
    }
    setNotesMap(updated);
    setIsEditingNote(false);
    setIsComposerOpen(false);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save note:', e);
    }
  };

  const openNoteComposer = () => {
    setDraftNote(notesMap[selectedDateKey] || '');
    setIsEditingNote(false);
    setIsComposerOpen(true);
  };

  const closeNoteComposer = () => {
    setIsComposerOpen(false);
    setDraftNote(notesMap[selectedDateKey] || '');
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    setViewYear(TODAY_YEAR);
    setViewMonth(TODAY_MONTH);
    setSelectedDateKey(TODAY_KEY);
    setActiveTab('calendar');
  };

  const calendarDays = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: CalendarCell[] = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateKey: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, dateKey: formatDateKey(viewYear, viewMonth, d) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, dateKey: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const selectedInfo = useMemo(() => {
    const { year, month, day } = parseDateKey(selectedDateKey);
    const dateObj = new Date(year, month, day);
    const weekdayName = WEEKDAYS_FULL[dateObj.getDay()];
    const holiday = HOLIDAYS.find((h) => h.date === selectedDateKey);
    const gift = ADVENT_GIFTS[(day - 1) % ADVENT_GIFTS.length];
    return {
      year,
      month,
      day,
      thaiYear: year + 543,
      weekdayName,
      holiday,
      gift,
      savedNote: notesMap[selectedDateKey] || '',
    };
  }, [selectedDateKey, notesMap]);

  const filteredHolidays = useMemo(() => {
    if (holidayFilter === 'all') return HOLIDAYS;
    return HOLIDAYS.filter((h) => h.type === holidayFilter);
  }, [holidayFilter]);

  const allNoteEntries = useMemo(() => {
    return Object.entries(notesMap).sort(([a], [b]) => a.localeCompare(b));
  }, [notesMap]);

  const tabItems: TabItem[] = [
    { id: 'calendar', label: 'ปฏิทิน' },
    { id: 'holidays', label: 'วันสำคัญ' },
    { id: 'notes', label: `บันทึก (${allNoteEntries.length})` },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View style={styles.brandRow}>
          <TouchableOpacity
            onPress={() => setScreenMode('star')}
            style={[styles.cdClasp, { borderColor: theme.gold }]}
          >
            <Text style={[styles.cdText, { color: theme.gold }]}>★</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.appTitle, { color: theme.textPrimary }]} numberOfLines={1}>
              Calendar 2027 — The Sweet Atelier
            </Text>
            <Text style={[styles.appSubtitle, { color: theme.textMuted }]} numberOfLines={1}>
              30 AVENUE MONTAIGNE · EDITION
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={openNoteComposer}
            activeOpacity={0.7}
            style={[
              styles.noteBtn,
              { borderColor: theme.gold, backgroundColor: theme.goldSoft },
            ]}
          >
            <Text style={[styles.noteBtnBadgeText, { color: theme.gold }]}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsDark(!isDark)}
            style={[
              styles.themeBtn,
              { borderColor: theme.border, backgroundColor: theme.surface },
            ]}
          >
            <Text style={[styles.themeBtnText, { color: theme.textPrimary }]}>
              {isDark ? '☀ Porcelain' : '☾ Noir'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.tabBar, { borderBottomColor: theme.border, backgroundColor: theme.bg }]}>
        {tabItems.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[
                styles.tabItem,
                active && { borderBottomColor: theme.gold, borderBottomWidth: 2 },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? theme.textPrimary : theme.textMuted },
                  active && { fontWeight: '600' },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'calendar' && (
          <>
            <View
              style={[
                styles.monthCard,
                { backgroundColor: theme.subtleCard, borderColor: theme.gold },
              ]}
            >
              <View style={styles.monthRow}>
                <TouchableOpacity
                  onPress={handlePrevMonth}
                  style={[styles.navArrow, { borderColor: theme.border, backgroundColor: theme.card }]}
                >
                  <Text style={[styles.navArrowText, { color: theme.textPrimary }]}>‹</Text>
                </TouchableOpacity>

                <View style={styles.monthCenter}>
                  <Text style={[styles.yearLabel, { color: theme.gold }]}>
                    {viewYear} · พ.ศ. {viewYear + 543}
                  </Text>
                  <Text style={[styles.monthTitle, { color: theme.textPrimary }]}>
                    {THAI_MONTHS[viewMonth]}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={handleNextMonth}
                  style={[styles.navArrow, { borderColor: theme.border, backgroundColor: theme.card }]}
                >
                  <Text style={[styles.navArrowText, { color: theme.textPrimary }]}>›</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={goToToday}
                style={[
                  styles.todayPill,
                  { borderColor: theme.gold, backgroundColor: theme.card },
                ]}
              >
                <Text style={[styles.todayPillText, { color: theme.textPrimary }]}>Today</Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.gridCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <View style={[styles.weekHeader, { borderBottomColor: theme.border }]}>
                {WEEKDAYS_SHORT.map((dayName, idx) => (
                  <View key={dayName} style={styles.weekCell}>
                    <Text
                      style={[
                        styles.weekText,
                        { color: idx === 0 ? theme.sunday : theme.textSecondary },
                      ]}
                    >
                      {dayName}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.daysWrap}>
                {calendarDays.map((cell: CalendarCell, index: number) => {
                  if (!cell.day || !cell.dateKey) {
                    return <View key={`empty-${index}`} style={styles.dayCell} />;
                  }

                  const isSelected = cell.dateKey === selectedDateKey;
                  const isToday = cell.dateKey === TODAY_KEY;
                  const isSunday = index % 7 === 0;
                  const holiday = HOLIDAYS.find((h) => h.date === cell.dateKey);
                  const hasNote = Boolean(notesMap[cell.dateKey]);

                  return (
                    <TouchableOpacity
                      key={cell.dateKey}
                      onPress={() => setSelectedDateKey(cell.dateKey!)}
                      style={styles.dayCell}
                    >
                      <View
                        style={[
                          styles.dayInner,
                          isSelected && { backgroundColor: theme.selectedBg },
                          !isSelected &&
                            isToday && { borderWidth: 1, borderColor: theme.gold },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayNumber,
                            {
                              color: isSelected
                                ? theme.selectedText
                                : isSunday
                                ? theme.sunday
                                : holiday
                                ? theme.holiday
                                : theme.textPrimary,
                            },
                          ]}
                        >
                          {cell.day}
                        </Text>

                        <View style={styles.dotRow}>
                          {holiday && (
                            <View
                              style={[
                                styles.dot,
                                {
                                  backgroundColor: isSelected
                                    ? theme.selectedText
                                    : theme.gold,
                                },
                              ]}
                            />
                          )}
                          {hasNote && (
                            <View
                              style={[
                                styles.dot,
                                {
                                  backgroundColor: isSelected
                                    ? theme.selectedText
                                    : theme.textPrimary,
                                },
                              ]}
                            />
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View
              style={[
                styles.detailCard,
                { backgroundColor: theme.subtleCard, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.detailWeekday, { color: theme.gold }]}>
                {selectedInfo.weekdayName}
              </Text>
              <Text style={[styles.detailDate, { color: theme.textPrimary }]}>
                {selectedInfo.day} {THAI_MONTHS[selectedInfo.month]} {selectedInfo.year}
              </Text>
              <Text style={[styles.detailThaiYear, { color: theme.textSecondary }]}>
                พ.ศ. {selectedInfo.thaiYear}
              </Text>

              {selectedInfo.holiday && (
                <View
                  style={[
                    styles.holidayBadge,
                    { backgroundColor: theme.goldSoft, borderColor: theme.gold },
                  ]}
                >
                  <Text style={[styles.holidayBadgeText, { color: theme.textPrimary }]}>
                    ✦ {selectedInfo.holiday.title}
                  </Text>
                </View>
              )}

              <View
                style={[
                  styles.drawerBox,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.drawerTag, { color: theme.gold }]}>
                  DRAWER N° {selectedInfo.gift.no} · ATELIER NOTE
                </Text>
                <Text style={[styles.drawerTitle, { color: theme.textPrimary }]}>
                  {selectedInfo.gift.name}
                </Text>
                <Text style={[styles.drawerDesc, { color: theme.textSecondary }]}>
                  {selectedInfo.gift.note}
                </Text>
              </View>

              <View
                style={[
                  styles.memoBox,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <View style={styles.memoHeader}>
                  <Text style={[styles.memoLabel, { color: theme.textSecondary }]}>
                    บันทึกส่วนตัวประจำวัน
                  </Text>
                  {!isEditingNote && (
                    <TouchableOpacity onPress={() => setIsEditingNote(true)}>
                      <Text style={[styles.editLink, { color: theme.gold }]}>
                        {selectedInfo.savedNote ? 'แก้ไข' : '+ เพิ่มบันทึก'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {isEditingNote ? (
                  <View>
                    <TextInput
                      value={draftNote}
                      onChangeText={setDraftNote}
                      placeholder="พิมพ์นัดหมายหรือบันทึกสำคัญ..."
                      placeholderTextColor={theme.textMuted}
                      multiline
                      style={[
                        styles.noteInput,
                        {
                          color: theme.textPrimary,
                          borderColor: theme.gold,
                          backgroundColor: theme.surface,
                        },
                      ]}
                    />
                    <View style={styles.noteActions}>
                      <TouchableOpacity
                        onPress={() => {
                          setDraftNote(selectedInfo.savedNote);
                          setIsEditingNote(false);
                        }}
                        style={[styles.cancelBtn, { borderColor: theme.border }]}
                      >
                        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>ยกเลิก</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={saveNote}
                        style={[styles.saveBtn, { backgroundColor: theme.gold }]}
                      >
                        <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 13 }}>
                          บันทึก
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <Text style={[styles.memoContent, { color: theme.textPrimary }]}>
                    {selectedInfo.savedNote || 'ยังไม่มีบันทึกสำหรับวันนี้'}
                  </Text>
                )}
              </View>
            </View>
          </>
        )}

        {activeTab === 'holidays' && (
          <View>
            <View style={styles.filterRow}>
              {FILTER_ITEMS.map((item) => {
                const active = holidayFilter === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => setHolidayFilter(item.id)}
                    style={[
                      styles.filterChip,
                      {
                        borderColor: active ? theme.gold : theme.border,
                        backgroundColor: active ? theme.goldSoft : theme.card,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? theme.textPrimary : theme.textSecondary,
                        fontSize: 12,
                        fontWeight: active ? '600' : '400',
                      }}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {filteredHolidays.map((item) => {
              const { year, month, day } = parseDateKey(item.date);
              return (
                <TouchableOpacity
                  key={item.date}
                  onPress={() => {
                    setViewYear(year);
                    setViewMonth(month);
                    setSelectedDateKey(item.date);
                    setActiveTab('calendar');
                  }}
                  style={[
                    styles.listCard,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.listDate, { color: theme.gold }]}>
                    {day} {THAI_MONTHS[month]} {year}
                  </Text>
                  <Text style={[styles.listTitle, { color: theme.textPrimary }]}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {activeTab === 'notes' && (
          <View>
            {allNoteEntries.length === 0 ? (
              <View style={[styles.emptyBox, { borderColor: theme.border }]}>
                <Text style={{ color: theme.textMuted, fontSize: 14 }}>
                  ยังไม่มีบันทึกในปฏิทิน เลือกวันที่ในหน้าปฏิทินเพื่อเพิ่มบันทึก
                </Text>
              </View>
            ) : (
              allNoteEntries.map(([dateKey, text]) => {
                const { year, month, day } = parseDateKey(dateKey);
                return (
                  <TouchableOpacity
                    key={dateKey}
                    onPress={() => {
                      setViewYear(year);
                      setViewMonth(month);
                      setSelectedDateKey(dateKey);
                      setActiveTab('calendar');
                    }}
                    style={[
                      styles.listCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.listDate, { color: theme.gold }]}>
                      {day} {THAI_MONTHS[month]} {year}
                    </Text>
                    <Text style={[styles.listTitle, { color: theme.textPrimary }]}>{text}</Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={isComposerOpen}
        transparent
        animationType="fade"
        onRequestClose={closeNoteComposer}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalRoot}
        >
          <Pressable style={styles.modalBackdrop} onPress={closeNoteComposer} />

          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.gold }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTag, { color: theme.gold }]}>ATELIER NOTE</Text>
              <TouchableOpacity
                onPress={closeNoteComposer}
                style={[styles.modalClose, { borderColor: theme.border }]}
              >
                <Text style={[styles.modalCloseText, { color: theme.textSecondary }]}>×</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              {selectedInfo.day} {THAI_MONTHS[selectedInfo.month]} {selectedInfo.year}
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
              {selectedInfo.weekdayName} · เขียนบันทึกสำหรับวันนี้
            </Text>

            <TextInput
              value={draftNote}
              onChangeText={setDraftNote}
              placeholder="พิมพ์นัดหมายหรือบันทึกสำคัญ..."
              placeholderTextColor={theme.textMuted}
              multiline
              autoFocus
              style={[
                styles.noteInput,
                styles.modalInput,
                {
                  color: theme.textPrimary,
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                },
              ]}
            />

            <View style={styles.noteActions}>
              <TouchableOpacity
                onPress={closeNoteComposer}
                style={[styles.cancelBtn, { borderColor: theme.border }]}
              >
                <Text style={{ color: theme.textSecondary, fontSize: 13 }}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={saveNote}
                style={[styles.saveBtn, { backgroundColor: theme.gold }]}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 13 }}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const starStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F3' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  title: { fontSize: 22, letterSpacing: 4, color: '#2F2618' },
  subtitle: { fontSize: 12, color: '#6E624D', marginTop: 2 },
  calendarBtn: {
    borderWidth: 1,
    borderColor: '#C8A252',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  calendarBtnText: { fontSize: 12, color: '#3B2F1E' },
  scrollBody: { alignItems: 'center', paddingBottom: 32 },
  starBox: {
    width: 360,
    maxWidth: '94%',
    aspectRatio: 0.95,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5DCC5',
    position: 'relative',
    overflow: 'hidden',
  },
  centerCircle: {
    position: 'absolute',
    left: '50%',
    top: '62%',
    width: 76,
    height: 76,
    marginLeft: -38,
    marginTop: -38,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: '#C8A252',
    backgroundColor: '#F5F0E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerLabel: { fontSize: 11, letterSpacing: 2, color: '#8C6219' },
  dayNode: {
    position: 'absolute',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: '#D6C7A5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayNodeText: { fontSize: 12, fontWeight: '600', color: '#3B2F1E' },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 },
  cdClasp: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cdText: { fontSize: 13, fontWeight: '700' },
  appTitle: { fontSize: 15, fontWeight: '600' },
  appSubtitle: { fontSize: 10, letterSpacing: 1, marginTop: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  noteBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteBtnBadgeText: { fontSize: 16, fontWeight: '700', lineHeight: 18 },
  themeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  themeBtnText: { fontSize: 12 },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1 },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 11 },
  tabText: { fontSize: 13 },
  scrollContent: { padding: 14, paddingBottom: 32 },
  monthCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  navArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navArrowText: { fontSize: 18 },
  monthCenter: { alignItems: 'center' },
  yearLabel: { fontSize: 11, fontWeight: '600' },
  monthTitle: { fontSize: 20, fontWeight: '700', marginTop: 2 },
  todayPill: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  todayPillText: { fontSize: 12 },
  gridCard: { borderWidth: 1, borderRadius: 12, overflow: 'hidden', marginBottom: 12 },
  weekHeader: { flexDirection: 'row', borderBottomWidth: 1, paddingVertical: 8 },
  weekCell: { flex: 1, alignItems: 'center' },
  weekText: { fontSize: 12, fontWeight: '600' },
  daysWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.2857%', aspectRatio: 1, padding: 3 },
  dayInner: {
    flex: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayNumber: { fontSize: 14, fontWeight: '500' },
  dotRow: { flexDirection: 'row', gap: 3, marginTop: 2 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  detailCard: { borderWidth: 1, borderRadius: 12, padding: 14 },
  detailWeekday: { fontSize: 12, fontWeight: '600' },
  detailDate: { fontSize: 18, fontWeight: '700', marginTop: 2 },
  detailThaiYear: { fontSize: 12, marginTop: 2 },
  holidayBadge: {
    marginTop: 10,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  holidayBadgeText: { fontSize: 12 },
  drawerBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  drawerTag: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  drawerTitle: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  drawerDesc: { fontSize: 12, marginTop: 2 },
  memoBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  memoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  memoLabel: { fontSize: 12, fontWeight: '600' },
  editLink: { fontSize: 12, fontWeight: '600' },
  memoContent: { fontSize: 13, lineHeight: 19 },
  noteInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  saveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  listCard: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  listDate: { fontSize: 12, fontWeight: '600' },
  listTitle: { fontSize: 14, marginTop: 3 },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 24,
    alignItems: 'center',
  },
  modalRoot: { flex: 1, justifyContent: 'center', padding: 20 },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalCard: { borderWidth: 1, borderRadius: 14, padding: 16 },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTag: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  modalClose: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: { fontSize: 16, lineHeight: 18 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginTop: 6 },
  modalSubtitle: { fontSize: 12, marginTop: 2, marginBottom: 10 },
  modalInput: { minHeight: 100 },
});