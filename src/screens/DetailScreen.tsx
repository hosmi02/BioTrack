import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { EventType } from '../types/events';
import {
  MEAL_OPTIONS,
  serializeDetails,
} from '../types/events';
import { useLabels } from '../context/LabelsContext';
import { insertEvent } from '../db/database';

const MOOD_OPTIONS = ['😫', '😕', '😐', '🙂', '😊'];

export function DetailScreen({
  type,
  timestamp,
  onSaved,
  onBack,
}: {
  type: EventType;
  timestamp: number;
  onSaved: () => void;
  onBack: () => void;
}) {
  // Eat
  const [meal, setMeal] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [food, setFood] = useState('');
  const [calories, setCalories] = useState('');

  // Sleep
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [hours, setHours] = useState('');

  // Drink
  const [beverage, setBeverage] = useState('');
  const [amount, setAmount] = useState('');
  const [drinkNotes, setDrinkNotes] = useState('');

  // No. 1 / No. 2
  const [notes, setNotes] = useState('');

  // Exercise
  const [exerciseType, setExerciseType] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [exerciseNotes, setExerciseNotes] = useState('');

  // Mood
  const [moodIndex, setMoodIndex] = useState<number | null>(null);
  const [moodNotes, setMoodNotes] = useState('');

  // Other
  const [otherText, setOtherText] = useState('');

  const buildDetailsString = (): string | null => {
    switch (type) {
      case 'eat':
        return serializeDetails(type, {
          eat: { meal, food: food.trim(), calories: calories.trim() },
        });
      case 'drink':
        return serializeDetails(type, {
          drink: {
            beverage: beverage.trim(),
            amount: amount.trim(),
            notes: drinkNotes.trim(),
          },
        });
      case 'sleep':
        return serializeDetails(type, {
          sleep: {
            startTime: startTime.trim(),
            endTime: endTime.trim(),
            hours: hours.trim(),
          },
        });
      case 'pee':
        return serializeDetails(type, { pee: { notes: notes.trim() } });
      case 'poop':
        return serializeDetails(type, { poop: { notes: notes.trim() } });
      case 'exercise':
        return serializeDetails(type, {
          exercise: {
            type: exerciseType.trim(),
            durationMinutes: durationMinutes.trim(),
            notes: exerciseNotes.trim(),
          },
        });
      case 'mood':
        return serializeDetails(type, {
          mood: {
            scale: moodIndex != null ? moodIndex + 1 : 0,
            notes: moodNotes.trim(),
          },
        });
      case 'other':
        return serializeDetails(type, { other: { text: otherText.trim() } });
      default:
        return null;
    }
  };

  const canSave = (): boolean => {
    if (type === 'other') return otherText.trim().length > 0;
    return true;
  };

  const handleSave = async () => {
    const details = buildDetailsString();
    await insertEvent({ type, timestamp, details });
    onSaved();
  };

  const { labels } = useLabels();
  const label = labels[type];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{label}</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Eat: meal, food, calories */}
          {type === 'eat' && (
            <>
              <View style={styles.section}>
                <Text style={styles.label}>Meal</Text>
                <View style={styles.mealRow}>
                  {MEAL_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.mealChip, meal === opt.value && styles.mealChipActive]}
                      onPress={() => setMeal(opt.value)}
                    >
                      <Text
                        style={[
                          styles.mealChipText,
                          meal === opt.value && styles.mealChipTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Food eaten</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={food}
                  onChangeText={setFood}
                  placeholder="What did you eat?"
                  placeholderTextColor="#999"
                  multiline
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Calories (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={calories}
                  onChangeText={setCalories}
                  placeholder="e.g. 450"
                  placeholderTextColor="#999"
                  keyboardType="number-pad"
                />
              </View>
            </>
          )}

          {/* Drink */}
          {type === 'drink' && (
            <>
              <View style={styles.section}>
                <Text style={styles.label}>Beverage</Text>
                <TextInput
                  style={styles.input}
                  value={beverage}
                  onChangeText={setBeverage}
                  placeholder="e.g. water, coffee, soda"
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Amount (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="e.g. 8 oz, 2 cups"
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Notes (optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={drinkNotes}
                  onChangeText={setDrinkNotes}
                  placeholder="Any notes"
                  placeholderTextColor="#999"
                  multiline
                />
              </View>
            </>
          )}

          {/* Sleep: start time, end time, hours */}
          {type === 'sleep' && (
            <>
              <View style={styles.section}>
                <Text style={styles.label}>Start time</Text>
                <TextInput
                  style={styles.input}
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="e.g. 10:30 PM"
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>End time</Text>
                <TextInput
                  style={styles.input}
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="e.g. 6:30 AM"
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Hours slept</Text>
                <TextInput
                  style={styles.input}
                  value={hours}
                  onChangeText={setHours}
                  placeholder="e.g. 8"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                />
              </View>
            </>
          )}

          {/* No. 1 (Pee) */}
          {type === 'pee' && (
            <View style={styles.section}>
              <Text style={styles.label}>Notes (optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Any notes"
                placeholderTextColor="#999"
                multiline
              />
            </View>
          )}

          {/* No. 2 (Poop) */}
          {type === 'poop' && (
            <View style={styles.section}>
              <Text style={styles.label}>Notes (optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Any notes"
                placeholderTextColor="#999"
                multiline
              />
            </View>
          )}

          {/* Exercise */}
          {type === 'exercise' && (
            <>
              <View style={styles.section}>
                <Text style={styles.label}>Type (e.g. walk, run)</Text>
                <TextInput
                  style={styles.input}
                  value={exerciseType}
                  onChangeText={setExerciseType}
                  placeholder="Exercise type"
                  placeholderTextColor="#999"
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Duration (minutes)</Text>
                <TextInput
                  style={styles.input}
                  value={durationMinutes}
                  onChangeText={setDurationMinutes}
                  placeholder="e.g. 30"
                  placeholderTextColor="#999"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Notes (optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={exerciseNotes}
                  onChangeText={setExerciseNotes}
                  placeholder="Any notes"
                  placeholderTextColor="#999"
                  multiline
                />
              </View>
            </>
          )}

          {/* Mood */}
          {type === 'mood' && (
            <>
              <View style={styles.section}>
                <Text style={styles.label}>How do you feel?</Text>
                <View style={styles.moodRow}>
                  {MOOD_OPTIONS.map((emoji, i) => (
                    <TouchableOpacity
                      key={i}
                      style={[
                        styles.moodBtn,
                        moodIndex === i && styles.moodBtnSelected,
                      ]}
                      onPress={() => setMoodIndex(i)}
                    >
                      <Text style={styles.moodEmoji}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Notes (optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={moodNotes}
                  onChangeText={setMoodNotes}
                  placeholder="Any notes"
                  placeholderTextColor="#999"
                  multiline
                />
              </View>
            </>
          )}

          {/* Other */}
          {type === 'other' && (
            <View style={styles.section}>
              <Text style={styles.label}>Details (required)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={otherText}
                onChangeText={setOtherText}
                placeholder="Describe..."
                placeholderTextColor="#999"
                multiline
              />
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.saveBtn,
              !canSave() && styles.saveBtnDisabled,
            ]}
            onPress={handleSave}
            disabled={!canSave()}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7f4',
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#c5e0d6',
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
  },
  backBtnText: {
    fontSize: 16,
    color: '#1a5f4a',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a5f4a',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#c5e0d6',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a1a1a',
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  mealRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mealChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#c5e0d6',
  },
  mealChipActive: {
    backgroundColor: '#1a5f4a',
    borderColor: '#1a5f4a',
  },
  mealChipText: {
    fontSize: 15,
    color: '#1a5f4a',
    fontWeight: '600',
  },
  mealChipTextActive: {
    color: '#fff',
  },
  moodRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  moodBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#c5e0d6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodBtnSelected: {
    borderColor: '#1a5f4a',
    backgroundColor: '#e0f2ec',
  },
  moodEmoji: {
    fontSize: 26,
  },
  saveBtn: {
    backgroundColor: '#1a5f4a',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
});
