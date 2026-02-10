import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getEvents } from '../db/database';
import { deleteAllEvents } from '../db/database';
import { formatDetailsForDisplay } from '../types/events';

function formatDate(ts: number): string {
  return new Date(ts).toISOString();
}

function escapeCsv(s: string): string {
  if (/[,"\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function SettingsScreen({
  onBack,
  onNavigateToButtonLabels,
}: {
  onBack: () => void;
  onNavigateToButtonLabels: () => void;
}) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const events = await getEvents(10000);
      const rows = [
        ['id', 'type', 'timestamp', 'timestamp_iso', 'details_readable', 'details_json'].join(','),
        ...events.map((e) =>
          [
            e.id,
            e.type,
            e.timestamp,
            formatDate(e.timestamp),
            escapeCsv(formatDetailsForDisplay(e.type, e.details)),
            escapeCsv(e.details ?? ''),
          ].join(',')
        ),
      ];
      const csv = rows.join('\n');
      const filename = `biotrack_export_${Date.now()}.csv`;
      const path = `${FileSystem.documentDirectory}${filename}`;
      await FileSystem.writeAsStringAsync(path, csv, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(path, {
          mimeType: 'text/csv',
          dialogTitle: 'Export BioTrack data',
        });
      } else {
        await Share.share({
          message: csv,
          title: 'BioTrack export',
        });
      }
    } catch (err) {
      Alert.alert('Export failed', String(err));
    } finally {
      setExporting(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear all data',
      'This will permanently delete all logged events. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: async () => {
            await deleteAllEvents();
            Alert.alert('Done', 'All data has been cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App</Text>
        <TouchableOpacity style={styles.row} onPress={onNavigateToButtonLabels}>
          <Text style={styles.rowText}>Customize button labels</Text>
          <Text style={styles.rowSubtext}>Change the text on home screen buttons</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        <TouchableOpacity
          style={styles.row}
          onPress={handleExport}
          disabled={exporting}
        >
          <Text style={styles.rowText}>Export to CSV</Text>
          <Text style={styles.rowSubtext}>
            {exporting ? 'Exporting…' : 'Save a copy to your device'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.row, styles.rowDanger]} onPress={handleClearData}>
          <Text style={styles.rowTextDanger}>Clear all data</Text>
          <Text style={styles.rowSubtext}>Permanently delete all events</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          BioTrack stores data only on this device. No account, no server, no
          analytics.
        </Text>
      </View>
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
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  row: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e8f0ed',
  },
  rowDanger: {
    borderColor: '#f0d0d0',
  },
  rowText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a5f4a',
  },
  rowTextDanger: {
    fontSize: 16,
    fontWeight: '600',
    color: '#c53030',
  },
  rowSubtext: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  footer: {
    padding: 20,
    marginTop: 'auto',
  },
  footerText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
