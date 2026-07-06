import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlantVisual from '../components/PlantVisual';
import { Button, Card, NoteText } from '../components/ui';
import { useApp } from '../context/AppContext';
import { colors, radius } from '../theme';

export default function OnboardingScreen({ navigation }) {
  const app = useApp();

  const finish = () => {
    app?.updateSettings?.({ onboardingCompleted: true });
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.plantRow}>
          <PlantVisual stage="sprout" size={150} />
        </View>
        <Text style={styles.title}>Sproutlyra</Text>
        <Text style={styles.subtitle}>
          A calm personal water log with a growing plant.
        </Text>

        <Card style={styles.card}>
          <Text style={styles.point}>
            Add water entries manually and watch today’s plant change.
          </Text>
          <Text style={styles.point}>
            Your daily log grows through four simple stages: Seed, Sprout, Leaf, and
            Bloom.
          </Text>
          <Text style={styles.point}>
            Set a daily goal, use glass presets, browse past daily gardens, and keep a
            simple streak.
          </Text>
          <Text style={styles.pointLast}>
            No sensors. No Health Connect. No account. Works offline.
          </Text>
        </Card>

        <Card style={styles.noteCard}>
          <NoteText>
            Sproutlyra is a manual personal water log. It does not detect drinking
            automatically and does not connect to Health Connect, Google Fit, sensors, or
            wearable devices. Reminders are gentle in-app cards only — no phone
            notifications. Everything is stored only on this device.
          </NoteText>
        </Card>

        <Button label="Start Today’s Plant" onPress={finish} style={styles.startButton} />
        <TouchableOpacity onPress={finish} style={styles.skip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 24, paddingBottom: 40 },
  plantRow: {
    alignItems: 'center',
    backgroundColor: colors.cardAlt,
    borderRadius: radius.scene,
    paddingVertical: 14,
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSoft,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  card: { marginBottom: 14 },
  point: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 12,
  },
  pointLast: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  noteCard: { backgroundColor: colors.cardAlt, marginBottom: 22 },
  startButton: { marginBottom: 10 },
  skip: { alignItems: 'center', paddingVertical: 10 },
  skipText: { fontSize: 15, color: colors.textSoft },
});
