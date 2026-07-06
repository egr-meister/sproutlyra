import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Card, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { makeDefaultReminders } from '../data/defaults';
import { colors } from '../theme';

function ReminderRow({ label, hint, value, onValueChange, disabled }) {
  return (
    <View style={[styles.row, disabled ? styles.rowDisabled : null]}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.border, true: colors.water }}
        thumbColor={value ? colors.teal : colors.white}
      />
    </View>
  );
}

export default function ReminderSettingsScreen() {
  const app = useApp();
  const reminders =
    app?.appData?.settings?.reminders ?? makeDefaultReminders();
  const enabled = reminders.enabled === true;

  const set = (patch) => app?.updateReminders?.(patch);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <ReminderRow
          label="Reminders enabled"
          hint="Gentle cards on the home screen"
          value={enabled}
          onValueChange={(v) => set({ enabled: v })}
        />
        <ReminderRow
          label="Morning note"
          hint="After 11:00 if today’s log is still empty"
          value={reminders.morningEnabled === true}
          onValueChange={(v) => set({ morningEnabled: v })}
          disabled={!enabled}
        />
        <ReminderRow
          label="Afternoon note"
          hint="After 16:00 if progress is below 50%"
          value={reminders.afternoonEnabled === true}
          onValueChange={(v) => set({ afternoonEnabled: v })}
          disabled={!enabled}
        />
        <ReminderRow
          label="Evening note"
          hint="After 19:00 if the goal is not reached"
          value={reminders.eveningEnabled === true}
          onValueChange={(v) => set({ eveningEnabled: v })}
          disabled={!enabled}
        />
      </Card>

      <Card style={styles.noteCard}>
        <NoteText>
          These are in-app reminder cards only. They do not send phone notifications.
          Reminders appear only while Sproutlyra is open, based on today’s log and the
          current time. The app never runs in the background and never asks for
          notification permission.
        </NoteText>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  card: { marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  rowDisabled: { opacity: 0.45 },
  rowText: { flex: 1, paddingRight: 12 },
  rowLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowHint: { fontSize: 12, color: colors.textSoft, marginTop: 2 },
  noteCard: { backgroundColor: colors.cardAlt },
});
