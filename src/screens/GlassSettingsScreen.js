import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button, NoteText, SectionTitle } from '../components/ui';
import { useApp } from '../context/AppContext';
import { colors, radius } from '../theme';

function GlassRow({ glass, onOpen, onToggleFavorite }) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Toggle favorite"
        onPress={onToggleFavorite}
        style={styles.star}
      >
        <Text style={styles.starText}>{glass?.favorite ? '★' : '☆'}</Text>
      </TouchableOpacity>
      <TouchableOpacity activeOpacity={0.7} onPress={onOpen} style={styles.rowBody}>
        <View style={styles.rowText}>
          <Text style={styles.rowName}>{glass?.name ?? 'Glass'}</Text>
          <Text style={styles.rowVolume}>
            {Math.max(0, Number(glass?.volumeMl ?? 0))} ml
            {glass?.custom ? ' · custom' : ''}
          </Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function GlassSettingsScreen({ navigation }) {
  const app = useApp();
  const glasses = app?.appData?.glasses ?? [];
  const defaults = glasses.filter((glass) => glass?.custom !== true);
  const customs = glasses.filter((glass) => glass?.custom === true);

  const toggleFavorite = (glass) => {
    if (!glass?.id) return;
    app?.updateGlass?.(glass.id, { favorite: glass.favorite !== true });
  };

  const confirmResetDefaults = () => {
    Alert.alert(
      'Reset default glasses?',
      'Small Cup, Glass, and Bottle will return to their original values. Custom glasses are kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => app?.resetDefaultGlasses?.(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionTitle>Default glasses</SectionTitle>
      {defaults.map((glass) => (
        <GlassRow
          key={glass?.id}
          glass={glass}
          onOpen={() => navigation.navigate('EditGlass', { glassId: glass?.id })}
          onToggleFavorite={() => toggleFavorite(glass)}
        />
      ))}
      {defaults.length === 0 ? (
        <NoteText style={styles.emptyNote}>
          No default glasses right now. Use “Reset Default Glasses” below to restore
          them.
        </NoteText>
      ) : null}

      <SectionTitle style={styles.customTitle}>Custom glasses</SectionTitle>
      {customs.map((glass) => (
        <GlassRow
          key={glass?.id}
          glass={glass}
          onOpen={() => navigation.navigate('EditGlass', { glassId: glass?.id })}
          onToggleFavorite={() => toggleFavorite(glass)}
        />
      ))}
      {customs.length === 0 ? (
        <NoteText style={styles.emptyNote}>No custom glasses yet.</NoteText>
      ) : null}

      <Button
        label="Add Glass"
        onPress={() => navigation.navigate('EditGlass', {})}
        style={styles.addButton}
      />
      <Button
        label="Reset Default Glasses"
        variant="outline"
        onPress={confirmResetDefaults}
        style={styles.resetButton}
      />

      <NoteText style={styles.snapshotNote}>
        Entries keep a snapshot of the glass name and volume, so past days stay correct
        even if a glass is edited or deleted later. Favorites (★) appear first on the
        home screen.
      </NoteText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 36 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    marginBottom: 8,
  },
  star: { paddingHorizontal: 14, paddingVertical: 14 },
  starText: { fontSize: 20, color: colors.tealDark },
  rowBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingRight: 14,
  },
  rowText: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowVolume: { fontSize: 13, color: colors.textSoft, marginTop: 1 },
  chevron: { fontSize: 22, color: colors.textSoft, marginLeft: 8 },
  customTitle: { marginTop: 18 },
  emptyNote: { marginBottom: 8 },
  addButton: { marginTop: 18 },
  resetButton: { marginTop: 10 },
  snapshotNote: { marginTop: 16, textAlign: 'center' },
});
