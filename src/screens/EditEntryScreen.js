import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Field, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { MAX_AMOUNT_ML } from '../data/defaults';
import { colors } from '../theme';
import {
  getCurrentTime,
  getTodayDate,
  isValidDateString,
  isValidTimeString,
} from '../utils/dates';

export default function EditEntryScreen({ navigation, route }) {
  const app = useApp();
  const entryId = route?.params?.entryId;
  const isEdit = Boolean(entryId);
  const entry = (app?.appData?.entries ?? []).find((item) => item?.id === entryId);

  const [date, setDate] = useState(
    entry?.date ?? route?.params?.date ?? getTodayDate()
  );
  const [time, setTime] = useState(entry?.time ?? getCurrentTime());
  const [amount, setAmount] = useState(
    entry ? String(entry.amountMl ?? '') : ''
  );
  const [glassName, setGlassName] = useState(
    entry?.glassNameSnapshot ?? 'Custom amount'
  );
  const [label, setLabel] = useState(entry?.label ?? '');
  const [errors, setErrors] = useState({});

  if (isEdit && !entry) {
    return (
      <View style={styles.missingWrap}>
        <Text style={styles.missingTitle}>This entry is no longer available.</Text>
        <Button label="Go Back" variant="outline" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const save = () => {
    const nextErrors = {};
    if (!isValidDateString(date)) {
      nextErrors.date = 'Please use the date format YYYY-MM-DD.';
    }
    if (!isValidTimeString(time)) {
      nextErrors.time = 'Please use the time format HH:mm.';
    }
    const value = Number(String(amount).replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0 || value > MAX_AMOUNT_ML) {
      nextErrors.amount = `Amount must be between 1 and ${MAX_AMOUNT_ML} ml.`;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const cleanName = glassName.trim() || 'Water';
    if (isEdit) {
      app?.updateEntry?.(entryId, {
        date,
        time,
        amountMl: Math.round(value),
        glassNameSnapshot: cleanName,
        label: label.trim(),
      });
    } else {
      app?.addEntry?.({
        date,
        time,
        amountMl: value,
        glass: { id: '', name: cleanName, volumeMl: value },
        source: 'custom',
        label,
      });
    }
    navigation.goBack();
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete this entry?',
      'This will remove the water entry from your log.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            app?.deleteEntry?.(entryId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Field
          label="Date (YYYY-MM-DD)"
          value={date}
          onChangeText={(v) => {
            setDate(v);
            setErrors((e) => ({ ...e, date: undefined }));
          }}
          placeholder="2026-07-05"
          error={errors.date}
          maxLength={10}
        />
        <Field
          label="Time (HH:mm)"
          value={time}
          onChangeText={(v) => {
            setTime(v);
            setErrors((e) => ({ ...e, time: undefined }));
          }}
          placeholder="14:30"
          error={errors.time}
          maxLength={5}
        />
        <Field
          label="Amount (ml)"
          value={amount}
          onChangeText={(v) => {
            setAmount(v);
            setErrors((e) => ({ ...e, amount: undefined }));
          }}
          placeholder="250"
          keyboardType="numeric"
          error={errors.amount}
          maxLength={5}
        />
        <Field
          label="Glass name"
          value={glassName}
          onChangeText={setGlassName}
          placeholder="Glass"
        />
        <Field
          label="Label (optional)"
          value={label}
          onChangeText={setLabel}
          placeholder="e.g. after a walk"
        />
        <Button label="Save Entry" onPress={save} />
        {isEdit ? (
          <Button
            label="Delete Entry"
            variant="danger"
            onPress={confirmDelete}
            style={styles.deleteButton}
          />
        ) : null}
      </Card>
      <NoteText style={styles.note}>
        Editing keeps this entry independent — it does not need the original glass to
        still exist.
      </NoteText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  card: { marginBottom: 14 },
  deleteButton: { marginTop: 10 },
  note: { textAlign: 'center' },
  missingWrap: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  missingTitle: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
});
