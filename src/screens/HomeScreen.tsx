import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { EventType } from '../types/events';
import { insertEvent } from '../db/database';
import { useLabels } from '../context/LabelsContext';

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

export function HomeScreen({
  onNavigateToDetail,
  onNavigateToHistory,
  onNavigateToSettings,
}: {
  onNavigateToDetail: (type: EventType, timestamp: number) => void;
  onNavigateToHistory: () => void;
  onNavigateToSettings: () => void;
}) {
  const { labels } = useLabels();
  const [promptVisible, setPromptVisible] = useState(false);
  const [pendingEvent, setPendingEvent] = useState<{
    type: EventType;
    timestamp: number;
  } | null>(null);
  const [justLogged, setJustLogged] = useState<string | null>(null);

  const handleEventPress = (type: EventType) => {
    const timestamp = Date.now();
    setPendingEvent({ type, timestamp });
    setPromptVisible(true);
  };

  const handleNoDetails = async () => {
    if (!pendingEvent) return;
    await insertEvent({
      type: pendingEvent.type,
      timestamp: pendingEvent.timestamp,
      details: null,
    });
    setPromptVisible(false);
    setJustLogged(labels[pendingEvent.type]);
    setPendingEvent(null);
    setTimeout(() => setJustLogged(null), 1500);
  };

  const handleYesDetails = () => {
    if (!pendingEvent) return;
    setPromptVisible(false);
    onNavigateToDetail(pendingEvent.type, pendingEvent.timestamp);
    setPendingEvent(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>BioTrack</Text>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={onNavigateToHistory} style={styles.navBtn}>
            <Text style={styles.navBtnText}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onNavigateToSettings} style={styles.navBtn}>
            <Text style={styles.navBtnText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.grid}>
        {EVENT_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={styles.button}
            onPress={() => handleEventPress(type)}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonLabel}>{labels[type]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {justLogged && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>Logged: {justLogged}</Text>
        </View>
      )}

      <Modal
        visible={promptVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPromptVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setPromptVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Add details?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnNo]}
                onPress={handleNoDetails}
              >
                <Text style={styles.modalBtnTextNo}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnYes]}
                onPress={handleYesDetails}
              >
                <Text style={styles.modalBtnTextYes}>Yes</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7f4',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a5f4a',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 12,
  },
  navBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#c5e0d6',
  },
  navBtnText: {
    fontSize: 15,
    color: '#1a5f4a',
    fontWeight: '600',
  },
  grid: {
    flex: 1,
    padding: 20,
    gap: 14,
    justifyContent: 'center',
  },
  button: {
    backgroundColor: '#1a5f4a',
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  toast: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    backgroundColor: '#1a5f4a',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  toastText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 320,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalBtnNo: {
    backgroundColor: '#f0f0f0',
  },
  modalBtnYes: {
    backgroundColor: '#1a5f4a',
  },
  modalBtnTextNo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },
  modalBtnTextYes: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
