import React, { useState, useEffect } from 'react';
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
import { useLabels } from '../context/LabelsContext';
import type { EventType } from '../types/events';
import { EVENT_TYPE_LABELS } from '../types/events';

const EVENT_TYPES: EventType[] = [
  'eat',
  'drink',
  'sleep',
  'poop',
  'pee',
  'exercise',
  'mood',
  'other',
];

export function ButtonLabelsScreen({ onBack }: { onBack: () => void }) {
  const { labels, setLabels, loadLabels } = useLabels();
  const [editing, setEditing] = useState<Record<EventType, string>>(labels);

  useEffect(() => {
    setEditing(labels);
  }, [labels]);

  const handleSave = async () => {
    await setLabels(editing);
    onBack();
  };

  const handleReset = () => {
    setEditing({ ...EVENT_TYPE_LABELS });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Button labels</Text>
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
          <Text style={styles.hint}>Change the text shown on each home screen button.</Text>
          {EVENT_TYPES.map((type) => (
            <View key={type} style={styles.row}>
              <Text style={styles.rowLabel}>{EVENT_TYPE_LABELS[type]} (default)</Text>
              <TextInput
                style={styles.input}
                value={editing[type]}
                onChangeText={(text) => setEditing((prev) => ({ ...prev, [type]: text }))}
                placeholder={EVENT_TYPE_LABELS[type]}
                placeholderTextColor="#999"
              />
            </View>
          ))}
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>Reset to defaults</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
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
  hint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  row: {
    marginBottom: 16,
  },
  rowLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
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
  resetBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  resetBtnText: {
    fontSize: 16,
    color: '#1a5f4a',
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#1a5f4a',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
});
