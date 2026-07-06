import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import PlantVisual from '../components/PlantVisual';
import { NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { getProgress, getStage } from '../logic/plantStages';
import { colors, radius } from '../theme';
import { formatRelativeDate } from '../utils/dates';

export default function HistoryScreen({ navigation }) {
  const app = useApp();
  const entries = app?.appData?.entries ?? [];
  const dailyGoalMl = Math.max(1, Number(app?.appData?.settings?.dailyGoalMl ?? 2000));

  const byDate = {};
  for (const entry of entries) {
    if (!entry?.date) continue;
    if (!byDate[entry.date]) byDate[entry.date] = [];
    byDate[entry.date].push(entry);
  }
  const dates = Object.keys(byDate).sort().reverse();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {dates.length === 0 ? (
        <View style={styles.emptyWrap}>
          <PlantVisual stage="seed" size={120} />
          <Text style={styles.emptyTitle}>No garden history yet.</Text>
          <NoteText style={styles.emptyNote}>
            Days with water entries will appear here as small daily gardens.
          </NoteText>
        </View>
      ) : (
        dates.map((date) => {
          const dayEntries = byDate[date] ?? [];
          const totalMl = dayEntries.reduce(
            (sum, item) => sum + Math.max(0, Number(item?.amountMl ?? 0)),
            0
          );
          const stage = getStage(getProgress(totalMl, dailyGoalMl));
          const goalReached = totalMl >= dailyGoalMl;
          const count = dayEntries.length;
          return (
            <TouchableOpacity
              key={date}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('DayDetail', { date })}
              style={styles.card}
            >
              <View style={styles.preview}>
                <PlantVisual stage={stage.key} size={56} />
              </View>
              <View style={styles.cardText}>
                <Text style={styles.cardDate}>{formatRelativeDate(date)}</Text>
                <Text style={styles.cardTotal}>
                  {totalMl} / {dailyGoalMl} ml · {stage.name}
                </Text>
                <Text style={styles.cardMeta}>
                  {goalReached ? 'Goal reached' : 'Goal not reached'} · {count}{' '}
                  {count === 1 ? 'entry' : 'entries'}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 36 },
  emptyWrap: { alignItems: 'center', marginTop: 40 },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginTop: 14,
  },
  emptyNote: { textAlign: 'center', marginTop: 6, paddingHorizontal: 30 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.large,
    padding: 12,
    marginBottom: 10,
  },
  preview: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.medium,
    padding: 4,
  },
  cardText: { flex: 1, marginLeft: 12 },
  cardDate: { fontSize: 16, fontWeight: '700', color: colors.text },
  cardTotal: { fontSize: 14, color: colors.text, marginTop: 2 },
  cardMeta: { fontSize: 12, color: colors.textSoft, marginTop: 2 },
  chevron: { fontSize: 24, color: colors.textSoft, marginLeft: 6 },
});
