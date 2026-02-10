import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EventType } from '../types/events';
import { EVENT_TYPE_LABELS } from '../types/events';

const STORAGE_KEY = 'biotrack_button_labels';

type LabelsState = Record<EventType, string>;

const defaultLabels: LabelsState = { ...EVENT_TYPE_LABELS };

interface LabelsContextValue {
  labels: LabelsState;
  loadLabels: () => Promise<void>;
  setLabels: (next: LabelsState) => Promise<void>;
}

const LabelsContext = createContext<LabelsContextValue | null>(null);

export function LabelsProvider({ children }: { children: React.ReactNode }) {
  const [labels, setLabelsState] = useState<LabelsState>(defaultLabels);

  const loadLabels = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const stored = JSON.parse(raw) as Partial<LabelsState>;
        const merged: LabelsState = { ...defaultLabels };
        (Object.keys(defaultLabels) as EventType[]).forEach((key) => {
          const v = stored[key];
          merged[key] = v != null && String(v).trim() ? String(v).trim() : defaultLabels[key];
        });
        setLabelsState(merged);
      } else {
        setLabelsState({ ...defaultLabels });
      }
    } catch {
      setLabelsState({ ...defaultLabels });
    }
  }, []);

  const setLabels = useCallback(async (next: LabelsState) => {
    const merged: LabelsState = { ...defaultLabels };
    (Object.keys(defaultLabels) as EventType[]).forEach((key) => {
      const v = next[key];
      merged[key] = v != null && String(v).trim() ? String(v).trim() : defaultLabels[key];
    });
    setLabelsState(merged);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {}
  }, []);

  useEffect(() => {
    loadLabels();
  }, [loadLabels]);

  return (
    <LabelsContext.Provider value={{ labels, loadLabels, setLabels }}>
      {children}
    </LabelsContext.Provider>
  );
}

export function useLabels(): LabelsContextValue {
  const ctx = useContext(LabelsContext);
  if (!ctx) throw new Error('useLabels must be used within LabelsProvider');
  return ctx;
}
