import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlantVisual from '../components/PlantVisual';
import { useApp } from '../context/AppContext';
import { getReminderMessage } from '../logic/reminders';
import { getProgress, getStage } from '../logic/plantStages';
import { calculateStreaks } from '../logic/streak';
import { colors, radius } from '../theme';
import { formatDisplayDate, getCurrentTime, getTodayDate } from '../utils/dates';

export default function HomeScreen({ navigation }) {
  const app = useApp();
  const appData = app?.appData;

  // Re-render on focus so date, reminders, and totals stay current.
  const [, setTick] = useState(0);
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => setTick((t) => t + 1));
    return unsubscribe;
  }, [navigation]);

  const today = getTodayDate();
  const entries = appData?.entries ?? [];
  const glasses = appData?.glasses ?? [];
  const dailyGoalMl = Math.max(1, Number(appData?.settings?.dailyGoalMl ?? 2000));
  const compact = appData?.settings?.compactMode === true;

  const todayEntries = entries?.filter?.((item) => item?.date === today) ?? [];
  const totalMl =
    todayEntries?.reduce?.(
      (sum, item) => sum + Math.max(0, Number(item?.amountMl ?? 0)),
      0
    ) ?? 0;
  const progress = getProgress(totalMl, dailyGoalMl);
  const stage = getStage(progress);
  const percent = Math.round(progress * 100);
  const remaining = Math.max(0, dailyGoalMl - totalMl);
  const goalReached = totalMl >= dailyGoalMl;

  const streaks = calculateStreaks(entries, dailyGoalMl);
  const reminder = getReminderMessage({
    totalMl,
    progress,
    reminders: appData?.settings?.reminders,
    now: new Date(),
  });

  const shownGlasses = [...glasses]
    .sort((a, b) => Number(b?.favorite === true) - Number(a?.favorite === true))
    .slice(0, 6);

  const loggedDaysCount = new Set(
    entries.map((item) => item?.date).filter(Boolean)
  ).size;

  const quickAdd = (glass) => {
    const volume = Number(glass?.volumeMl);
    if (!glass || !(volume > 0)) return;
    app?.addEntry?.({
      date: today,
      time: getCurrentTime(),
      amountMl: volume,
      glass,
      source: 'glass',
      label: '',
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Compact header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.appTitle}>Sproutlyra</Text>
            <Text style={styles.appTagline}>Personal water log</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => navigation.navigate('Settings')}
            style={styles.settingsButton}
          >
            <Text style={styles.settingsIcon}>⚙</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.dateLine}>Today · {formatDisplayDate(today)}</Text>

        {/* Daily plant scene */}
        <View style={styles.scene}>
          <PlantVisual stage={stage.key} size={compact ? 150 : 210} />
          <View style={styles.stageChip}>
            <Text style={styles.stageChipText}>
              Today’s plant stage: {stage.name}
            </Text>
          </View>
          {totalMl <= 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Today’s plant is still a seed.</Text>
              <Text style={styles.emptyText}>
                Add a water entry to start today’s log.
              </Text>
            </View>
          ) : (
            <Text style={styles.stageDescription}>{stage.description}</Text>
          )}
        </View>

        {/* Quiet log labels */}
        <View style={styles.logRow}>
          <Text style={styles.logTotal}>
            {totalMl} of {dailyGoalMl} ml
          </Text>
          <Text style={styles.logPercent}>{percent}% logged</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>
        <Text style={styles.logRemaining}>
          {goalReached ? 'Daily goal reached' : `${remaining} ml left`}
        </Text>

        {/* Gentle in-app reminder card */}
        {reminder ? (
          <View style={styles.reminderCard}>
            <View style={styles.reminderDot} />
            <View style={styles.reminderBody}>
              <Text style={styles.reminderText}>{reminder}</Text>
              <Text style={styles.reminderCaption}>In-app note · shown only here</Text>
            </View>
          </View>
        ) : null}

        {/* Watering controls */}
        <Text style={styles.addLabel}>Add water manually</Text>
        <View style={styles.glassRow}>
          {shownGlasses.map((glass) => (
            <TouchableOpacity
              key={glass?.id ?? Math.random().toString(36)}
              activeOpacity={0.75}
              onPress={() => quickAdd(glass)}
              style={styles.glassButton}
            >
              <Text style={styles.glassName} numberOfLines={1}>
                {glass?.favorite ? '★ ' : ''}
                {glass?.name ?? 'Glass'}
              </Text>
              <Text style={styles.glassVolume}>
                +{Math.max(0, Number(glass?.volumeMl ?? 0))} ml
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.navigate('CustomAmount', { date: today })}
            style={[styles.glassButton, styles.customButton]}
          >
            <Text style={styles.customButtonText}>+ Custom</Text>
            <Text style={styles.glassVolume}>any amount</Text>
          </TouchableOpacity>
        </View>

        {/* Quiet footer notes: streak + past gardens */}
        <View style={styles.footerRow}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.navigate('Streak')}
            style={styles.footerCard}
          >
            <Text style={styles.footerCaption}>Current streak</Text>
            <Text style={styles.footerValue}>
              {streaks.current} {streaks.current === 1 ? 'day' : 'days'}
            </Text>
            <Text style={styles.footerHint}>Best: {streaks.best}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.navigate('History')}
            style={styles.footerCard}
          >
            <Text style={styles.footerCaption}>Garden history</Text>
            <Text style={styles.footerValue}>
              {loggedDaysCount} {loggedDaysCount === 1 ? 'day' : 'days'}
            </Text>
            <Text style={styles.footerHint}>View past gardens ›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => navigation.navigate('DayDetail', { date: today })}
          style={styles.todayDetailLink}
        >
          <Text style={styles.todayDetailText}>
            Today’s entries ({todayEntries.length}) ›
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 36 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appTitle: { fontSize: 24, fontWeight: '700', color: colors.text },
  appTagline: { fontSize: 13, color: colors.textSoft, marginTop: 1 },
  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: { fontSize: 20, color: colors.text },
  dateLine: { fontSize: 14, color: colors.textSoft, marginTop: 8, marginBottom: 12 },
  scene: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.scene,
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  stageChip: {
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginTop: 4,
  },
  stageChipText: { fontSize: 13, fontWeight: '600', color: colors.tealDark },
  stageDescription: { fontSize: 13, color: colors.textSoft, marginTop: 8 },
  emptyState: { alignItems: 'center', marginTop: 8 },
  emptyTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  emptyText: { fontSize: 13, color: colors.textSoft, marginTop: 2 },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 18,
  },
  logTotal: { fontSize: 20, fontWeight: '700', color: colors.text },
  logPercent: { fontSize: 14, color: colors.textSoft },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.teal,
  },
  logRemaining: { fontSize: 13, color: colors.textSoft, marginTop: 6 },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.large,
    padding: 14,
    marginTop: 16,
  },
  reminderDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.leaf,
    marginRight: 12,
  },
  reminderBody: { flex: 1 },
  reminderText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  reminderCaption: { fontSize: 11, color: colors.textSoft, marginTop: 3 },
  addLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 20,
    marginBottom: 10,
  },
  glassRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  glassButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    paddingVertical: 10,
    paddingHorizontal: 14,
    margin: 4,
    minWidth: 96,
  },
  glassName: { fontSize: 14, fontWeight: '600', color: colors.text },
  glassVolume: { fontSize: 12, color: colors.tealDark, marginTop: 2 },
  customButton: {
    borderColor: colors.teal,
    borderStyle: 'dashed',
    backgroundColor: colors.background,
  },
  customButtonText: { fontSize: 14, fontWeight: '600', color: colors.tealDark },
  footerRow: {
    flexDirection: 'row',
    marginTop: 20,
    marginHorizontal: -5,
  },
  footerCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.large,
    padding: 14,
    marginHorizontal: 5,
  },
  footerCaption: { fontSize: 12, color: colors.textSoft },
  footerValue: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 3 },
  footerHint: { fontSize: 12, color: colors.tealDark, marginTop: 3 },
  todayDetailLink: { paddingVertical: 14, alignItems: 'center' },
  todayDetailText: { fontSize: 14, color: colors.tealDark, fontWeight: '600' },
});
