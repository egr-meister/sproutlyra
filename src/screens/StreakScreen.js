import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { calculateStreaks } from '../logic/streak';
import { colors } from '../theme';

export default function StreakScreen() {
  const app = useApp();
  const entries = app?.appData?.entries ?? [];
  const dailyGoalMl = Math.max(1, Number(app?.appData?.settings?.dailyGoalMl ?? 2000));
  const streaks = calculateStreaks(entries, dailyGoalMl);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <Card style={styles.statCard}>
          <Text style={styles.statCaption}>Current streak</Text>
          <Text style={styles.statValue}>{streaks.current}</Text>
          <Text style={styles.statUnit}>
            {streaks.current === 1 ? 'day' : 'days'}
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statCaption}>Best streak</Text>
          <Text style={styles.statValue}>{streaks.best}</Text>
          <Text style={styles.statUnit}>{streaks.best === 1 ? 'day' : 'days'}</Text>
        </Card>
      </View>

      {!streaks.todayReached ? (
        <Card style={styles.hintCard}>
          <Text style={styles.hintText}>
            Reach today’s goal to continue your streak.
          </Text>
        </Card>
      ) : null}

      <Card style={styles.infoCard}>
        <Text style={styles.infoTitle}>How the streak works</Text>
        <NoteText>
          A streak counts consecutive days where your logged total reached the daily
          goal. If a day ends below the goal, the current streak starts over. The streak
          is informational only — there are no rewards, prizes, or leaderboards.
        </NoteText>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  row: { flexDirection: 'row', marginHorizontal: -5 },
  statCard: { flex: 1, marginHorizontal: 5, alignItems: 'center' },
  statCaption: { fontSize: 13, color: colors.textSoft },
  statValue: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.tealDark,
    marginTop: 4,
  },
  statUnit: { fontSize: 13, color: colors.textSoft },
  hintCard: { marginTop: 12, backgroundColor: colors.cardAlt },
  hintText: { fontSize: 14, color: colors.text },
  infoCard: { marginTop: 12 },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
});
