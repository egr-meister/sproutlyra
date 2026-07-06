import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import PlantVisual from '../components/PlantVisual';
import { Button, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { getProgress, getStage } from '../logic/plantStages';
import { colors, radius } from '../theme';
import { formatRelativeDate, getTodayDate } from '../utils/dates';

export default function DayDetailScreen({ navigation, route }) {
  const app = useApp();
  const date = route?.params?.date ?? getTodayDate();

  const entries = app?.appData?.entries ?? [];
  const dailyGoalMl = Math.max(1, Number(app?.appData?.settings?.dailyGoalMl ?? 2000));
  const dayEntries = (entries?.filter?.((item) => item?.date === date) ?? []).sort(
    (a, b) => String(a?.time ?? '').localeCompare(String(b?.time ?? ''))
  );
  const totalMl = dayEntries.reduce(
    (sum, item) => sum + Math.max(0, Number(item?.amountMl ?? 0)),
    0
  );
  const progress = getProgress(totalMl, dailyGoalMl);
  const stage = getStage(progress);
  const percent = Math.round(progress * 100);

  const confirmDeleteEntry = (entry) => {
    Alert.alert(
      'Delete this entry?',
      'This will remove the water entry from your log.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => app?.deleteEntry?.(entry?.id),
        },
      ]
    );
  };

  const confirmResetDay = () => {
    Alert.alert(
      'Reset this day?',
      'This will remove all water entries for the selected day.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => app?.resetDay?.(date),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <PlantVisual stage={stage.key} size={96} />
        <View style={styles.headerText}>
          <Text style={styles.dateTitle}>{formatRelativeDate(date)}</Text>
          <Text style={styles.stageLine}>Plant stage: {stage.name}</Text>
          <Text style={styles.totalLine}>
            {totalMl} of {dailyGoalMl} ml · {percent}% logged
          </Text>
          <Text style={styles.goalLine}>
            {totalMl >= dailyGoalMl ? 'Daily goal reached' : 'Goal not reached'}
          </Text>
        </View>
      </View>

      <Text style={styles.listTitle}>
        Water entries ({dayEntries.length})
      </Text>

      {dayEntries.length === 0 ? (
        <NoteText style={styles.emptyNote}>No water entries for this day.</NoteText>
      ) : (
        dayEntries.map((entry) => (
          <View key={entry?.id} style={styles.entryRow}>
            <View style={styles.entryMain}>
              <Text style={styles.entryTime}>{entry?.time ?? '--:--'}</Text>
              <View style={styles.entryText}>
                <Text style={styles.entryAmount}>
                  {Math.max(0, Number(entry?.amountMl ?? 0))} ml ·{' '}
                  {entry?.glassNameSnapshot ?? 'Water'}
                </Text>
                <Text style={styles.entryMeta}>
                  {entry?.source === 'glass' ? 'glass preset' : 'custom'}
                  {entry?.label ? ` · ${entry.label}` : ''}
                </Text>
              </View>
            </View>
            <View style={styles.entryActions}>
              <TouchableOpacity
                onPress={() => navigation.navigate('EditEntry', { entryId: entry?.id })}
                style={styles.entryAction}
              >
                <Text style={styles.entryActionText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => confirmDeleteEntry(entry)}
                style={styles.entryAction}
              >
                <Text style={[styles.entryActionText, styles.entryDeleteText]}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Button
        label="Add Entry"
        variant="outline"
        onPress={() => navigation.navigate('CustomAmount', { date })}
        style={styles.addButton}
      />
      <Button
        label="Reset Day"
        variant="danger"
        onPress={confirmResetDay}
        style={styles.resetButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 36 },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardAlt,
    borderRadius: radius.large,
    padding: 14,
  },
  headerText: { flex: 1, marginLeft: 12 },
  dateTitle: { fontSize: 19, fontWeight: '700', color: colors.text },
  stageLine: { fontSize: 14, color: colors.tealDark, marginTop: 3 },
  totalLine: { fontSize: 14, color: colors.text, marginTop: 3 },
  goalLine: { fontSize: 13, color: colors.textSoft, marginTop: 3 },
  listTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 18,
    marginBottom: 8,
  },
  emptyNote: { marginBottom: 8 },
  entryRow: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    padding: 12,
    marginBottom: 8,
  },
  entryMain: { flexDirection: 'row', alignItems: 'center' },
  entryTime: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.tealDark,
    width: 52,
  },
  entryText: { flex: 1 },
  entryAmount: { fontSize: 15, fontWeight: '600', color: colors.text },
  entryMeta: { fontSize: 12, color: colors.textSoft, marginTop: 1 },
  entryActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 6,
  },
  entryAction: { paddingHorizontal: 10, paddingVertical: 4 },
  entryActionText: { fontSize: 13, fontWeight: '600', color: colors.tealDark },
  entryDeleteText: { color: colors.danger },
  addButton: { marginTop: 12 },
  resetButton: { marginTop: 10 },
});
