import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Button, Card, Field, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { MAX_GLASS_VOLUME_ML } from '../data/defaults';
import { colors } from '../theme';

export default function EditGlassScreen({ navigation, route }) {
  const app = useApp();
  const glassId = route?.params?.glassId;
  const isEdit = Boolean(glassId);
  const glass = (app?.appData?.glasses ?? []).find((item) => item?.id === glassId);

  const [name, setName] = useState(glass?.name ?? '');
  const [volume, setVolume] = useState(glass ? String(glass.volumeMl ?? '') : '');
  const [favorite, setFavorite] = useState(glass?.favorite === true);
  const [errors, setErrors] = useState({});

  if (isEdit && !glass) {
    return (
      <View style={styles.missingWrap}>
        <Text style={styles.missingTitle}>This glass is no longer available.</Text>
        <Button label="Go Back" variant="outline" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const save = () => {
    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter a glass name.';
    }
    const value = Number(String(volume).replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0 || value > MAX_GLASS_VOLUME_ML) {
      nextErrors.volume = `Volume must be between 1 and ${MAX_GLASS_VOLUME_ML} ml.`;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (isEdit) {
      app?.updateGlass?.(glassId, {
        name: name.trim(),
        volumeMl: Math.round(value),
        favorite,
      });
    } else {
      app?.addGlass?.({ name: name.trim(), volumeMl: value, favorite });
    }
    navigation.goBack();
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete this glass?',
      'Past entries keep their saved name and volume, so your history stays correct.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            app?.deleteGlass?.(glassId);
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
          label="Glass name"
          value={name}
          onChangeText={(v) => {
            setName(v);
            setErrors((e) => ({ ...e, name: undefined }));
          }}
          placeholder="e.g. Big Mug"
          error={errors.name}
        />
        <Field
          label="Volume (ml)"
          value={volume}
          onChangeText={(v) => {
            setVolume(v);
            setErrors((e) => ({ ...e, volume: undefined }));
          }}
          placeholder="e.g. 350"
          keyboardType="numeric"
          error={errors.volume}
          maxLength={4}
        />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Favorite (shown first)</Text>
          <Switch
            value={favorite}
            onValueChange={setFavorite}
            trackColor={{ false: colors.border, true: colors.water }}
            thumbColor={favorite ? colors.teal : colors.white}
          />
        </View>
        <Button label="Save Glass" onPress={save} />
        {isEdit && glass?.custom === true ? (
          <Button
            label="Delete Glass"
            variant="danger"
            onPress={confirmDelete}
            style={styles.deleteButton}
          />
        ) : null}
      </Card>
      {isEdit && glass?.custom !== true ? (
        <NoteText style={styles.note}>
          Default glasses can be edited but not deleted. Use “Reset Default Glasses” to
          restore their original values.
        </NoteText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  card: { marginBottom: 14 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  switchLabel: { fontSize: 15, color: colors.text },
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
