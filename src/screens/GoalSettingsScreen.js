import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Button, Card, Field, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { DEFAULT_GOAL_ML, MAX_GOAL_ML } from '../data/defaults';
import { colors } from '../theme';

export default function GoalSettingsScreen({ navigation }) {
  const app = useApp();
  const currentGoal = Math.max(
    1,
    Number(app?.appData?.settings?.dailyGoalMl ?? DEFAULT_GOAL_ML)
  );

  const [goal, setGoal] = useState(String(currentGoal));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const save = () => {
    const value = Number(String(goal).replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('The daily goal must be greater than 0 ml.');
      setSaved(false);
      return;
    }
    if (value > MAX_GOAL_ML) {
      setError(`Please keep the daily goal at ${MAX_GOAL_ML} ml or less.`);
      setSaved(false);
      return;
    }
    app?.updateSettings?.({ dailyGoalMl: Math.round(value) });
    setError('');
    setSaved(true);
  };

  const resetDefault = () => {
    setGoal(String(DEFAULT_GOAL_ML));
    app?.updateSettings?.({ dailyGoalMl: DEFAULT_GOAL_ML });
    setError('');
    setSaved(true);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Text style={styles.currentLine}>Current daily goal: {currentGoal} ml</Text>
        <Field
          label="Daily goal (ml)"
          value={goal}
          onChangeText={(v) => {
            setGoal(v);
            setError('');
            setSaved(false);
          }}
          placeholder="2000"
          keyboardType="numeric"
          error={error}
          maxLength={5}
        />
        {saved ? <Text style={styles.savedText}>Daily goal saved.</Text> : null}
        <Button label="Save Goal" onPress={save} />
        <Button
          label={`Reset to Default (${DEFAULT_GOAL_ML} ml)`}
          variant="outline"
          onPress={resetDefault}
          style={styles.resetButton}
        />
      </Card>
      <NoteText style={styles.note}>
        The goal is a personal tracking target for your water log. Progress is shown
        through the plant stages; totals above the goal are still recorded.
      </NoteText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  card: { marginBottom: 14 },
  currentLine: { fontSize: 14, color: colors.textSoft, marginBottom: 14 },
  savedText: { fontSize: 13, color: colors.leafDark, marginBottom: 10 },
  resetButton: { marginTop: 10 },
  note: { textAlign: 'center' },
});
