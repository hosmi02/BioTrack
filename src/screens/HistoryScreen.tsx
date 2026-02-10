import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { HealthEvent, EventType } from '../types/events';
import { formatDetailsForDisplay } from '../types/events';
import { useLabels } from '../context/LabelsContext';
import { getEvents } from '../db/database';

function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (isToday) {
    return d.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function EventRow({ item, label }: { item: HealthEvent; label: string }) {
  const detailsText = formatDetailsForDisplay(item.type, item.details);
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowType}>{label}</Text>
        <Text style={styles.rowTime}>{formatDate(item.timestamp)}</Text>
      </View>
      {detailsText ? (
        <Text style={styles.rowDetails} numberOfLines={3}>
          {detailsText}
        </Text>
      ) : null}
    </View>
  );
}

export function HistoryScreen({ onBack }: { onBack: () => void }) {
  const { labels } = useLabels();
  const [events, setEvents] = useState<HealthEvent[]>([]);
  const [filter, setFilter] = useState<EventType | 'all'>('all');

  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    const list = await getEvents();
    setEvents(list);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const filtered =
    filter === 'all'
      ? events
      : events.filter((e) => e.type === filter);

  const types: (EventType | 'all')[] = [
    'all',
    'eat',
    'drink',
    'sleep',
    'poop',
    'pee',
    'exercise',
    'mood',
    'other',
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>History</Text>
      </View>

      <View style={styles.filterRow}>
        {types.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.filterChip, filter === t && styles.filterChipActive]}
            onPress={() => setFilter(t)}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === t && styles.filterChipTextActive,
              ]}
            >
              {t === 'all' ? 'All' : labels[t]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <EventRow item={item} label={labels[item.type]} />}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.empty}>No events yet. Log from the home screen.</Text>
        }
        onRefresh={onRefresh}
        refreshing={refreshing}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7f4',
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
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#c5e0d6',
  },
  filterChipActive: {
    backgroundColor: '#1a5f4a',
    borderColor: '#1a5f4a',
  },
  filterChipText: {
    fontSize: 14,
    color: '#1a5f4a',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  row: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e8f0ed',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  rowType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a5f4a',
  },
  rowTime: {
    fontSize: 14,
    color: '#666',
  },
  rowDetails: {
    fontSize: 14,
    color: '#444',
    marginLeft: 0,
  },
  empty: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 40,
  },
});
