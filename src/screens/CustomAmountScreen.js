import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Button, Card, Field, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { MAX_AMOUNT_ML } from '../data/defaults';
import { colors } from '../theme';
import { formatRelativeDate, getCurrentTime, getTodayDate } from '../utils/dates';

export default function CustomAmountScreen({ navigation, route }) {
  const app = useApp();
  const date = route?.params?.date ?? getTodayDate();

  const [amount, setAmount] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');

  const addEntry = () => {
    const value = Number(String(amount).replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('Please enter an amount greater than 0 ml.');
      return;
    }
    if (value > MAX_AMOUNT_ML) {
      setError(`Please keep a single entry at ${MAX_AMOUNT_ML} ml or less.`);
      return;
    }
    app?.addEntry?.({
      date,
      time: getCurrentTime(),
      amountMl: value,
      glass: null,
      source: 'custom',
      label,
    });
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.dateLine}>Adding to: {formatRelativeDate(date)}</Text>
      <Card style={styles.card}>
        <Field
          label="Amount (ml)"
          value={amount}
          onChangeText={(v) => {
            setAmount(v);
            setError('');
          }}
          placeholder="e.g. 300"
          keyboardType="numeric"
          error={error}
          maxLength={5}
        />
        <Field
          label="Label (optional)"
          value={label}
          onChangeText={setLabel}
          placeholder="e.g. herbal tea"
        />
        <Button label="Add Entry" onPress={addEntry} />
      </Card>
      <NoteText style={styles.note}>
        Water entries are added manually. This entry is saved only on this device.
      </NoteText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  dateLine: { fontSize: 14, color: colors.textSoft, marginBottom: 12 },
  card: { marginBottom: 14 },
  note: { textAlign: 'center' },
});
