import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, NoteText, SectionTitle } from '../components/ui';
import { useApp } from '../context/AppContext';
import { colors, radius } from '../theme';
import { getTodayDate } from '../utils/dates';

function Row({ title, subtitle, onPress, danger }) {
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={styles.row}>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, danger ? styles.rowTitleDanger : null]}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }) {
  const app = useApp();
  const settings = app?.appData?.settings ?? {};
  const dailyGoalMl = Math.max(1, Number(settings?.dailyGoalMl ?? 2000));
  const compactMode = settings?.compactMode === true;

  const confirmResetToday = () => {
    Alert.alert(
      'Reset this day?',
      'This will remove all water entries for the selected day.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => app?.resetDay?.(getTodayDate()),
        },
      ]
    );
  };

  const confirmDeleteAllEntries = () => {
    Alert.alert(
      'Delete all water records?',
      'This will remove every water entry and the whole garden history. Glasses, goal, and settings are kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => app?.deleteAllEntries?.(),
        },
      ]
    );
  };

  const confirmResetAll = () => {
    Alert.alert(
      'Reset all local data?',
      'This will remove all entries, glasses, goals, streak data, reminders, and settings from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset everything',
          style: 'destructive',
          onPress: () => {
            app?.resetAllData?.();
            navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionTitle>Log</SectionTitle>
      <Row
        title="Daily goal"
        subtitle={`${dailyGoalMl} ml`}
        onPress={() => navigation.navigate('GoalSettings')}
      />
      <Row
        title="Glasses"
        subtitle="Presets and custom glasses"
        onPress={() => navigation.navigate('GlassSettings')}
      />
      <Row
        title="In-app reminders"
        subtitle="Gentle cards, no phone notifications"
        onPress={() => navigation.navigate('ReminderSettings')}
      />

      <SectionTitle>Display</SectionTitle>
      <View style={styles.switchRow}>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Compact mode</Text>
          <Text style={styles.rowSubtitle}>Smaller plant scene on the home screen</Text>
        </View>
        <Switch
          value={compactMode}
          onValueChange={(v) => app?.updateSettings?.({ compactMode: v })}
          trackColor={{ false: colors.border, true: colors.water }}
          thumbColor={compactMode ? colors.teal : colors.white}
        />
      </View>

      <SectionTitle>Data</SectionTitle>
      <Row title="Reset today" subtitle="Remove today’s entries" onPress={confirmResetToday} />
      <Row
        title="Delete all water records"
        subtitle="Clears entries and garden history"
        onPress={confirmDeleteAllEntries}
        danger
      />
      <Row
        title="Reset all local data"
        subtitle="Back to a fresh start"
        onPress={confirmResetAll}
        danger
      />

      <SectionTitle>About</SectionTitle>
      <Row
        title="Show onboarding again"
        subtitle="Replay the welcome screens"
        onPress={() => navigation.navigate('Onboarding')}
      />
      <Card style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>Sproutlyra 1.0.0</Text>
        <NoteText style={styles.aboutBlock}>
          Sproutlyra is a manual personal water log. It does not detect drinking
          automatically and does not connect to Health Connect, Google Fit, sensors, or
          wearable devices.
        </NoteText>
        <NoteText style={styles.aboutBlock}>
          Sproutlyra is a personal water log. It does not provide medical advice and does
          not claim to improve health.
        </NoteText>
        <NoteText>
          Privacy: Sproutlyra stores water entries, glass presets, goals, garden history,
          streaks, reminders, and settings only on this device. No account, no ads, no
          analytics, no internet connection, no sensors, no Google Fit, no Health
          Connect, and no notification permission.
        </NoteText>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  rowText: { flex: 1, paddingRight: 10 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowTitleDanger: { color: colors.danger },
  rowSubtitle: { fontSize: 12, color: colors.textSoft, marginTop: 2 },
  chevron: { fontSize: 22, color: colors.textSoft },
  aboutCard: { marginTop: 4 },
  aboutTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  aboutBlock: { marginBottom: 10 },
});
