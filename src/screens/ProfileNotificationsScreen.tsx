import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProfileStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfileNotifications'>;

const KEY = '@profile_notifications_settings';

const COLORS = {
  bg: '#1a1a2e',
  surface: '#2d2d44',
  border: '#3d3d5c',
  text: '#f5f5f5',
  muted: '#9ca3af',
  primary: '#d946ef',
};

type Settings = {
  promotions: boolean;
  orders: boolean;
  newProducts: boolean;
};

const DEFAULTS: Settings = {
  promotions: true,
  orders: true,
  newProducts: false,
};

export const ProfileNotificationsScreen = ({ navigation }: Props) => {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  useEffect(() => {
    const load = async () => {
      const raw = await AsyncStorage.getItem(KEY);
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as Settings;
        setSettings({ ...DEFAULTS, ...parsed });
      } catch {
        // ignore
      }
    };
    load();
  }, []);

  const update = async (next: Settings) => {
    setSettings(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>Notificações</Text>
            <Text style={styles.subtitle}>Controle alertas e promoções da sua conta.</Text>
          </View>

          <View style={styles.card}>
            <SettingRow label="Promoções e novidades" value={settings.promotions} onChange={(value) => update({ ...settings, promotions: value })} />
            <SettingRow label="Atualizações de pedidos" value={settings.orders} onChange={(value) => update({ ...settings, orders: value })} />
            <SettingRow label="Novos produtos" value={settings.newProducts} onChange={(value) => update({ ...settings, newProducts: value })} />
          </View>

          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.goBack()}>
            <Text style={styles.secondaryButtonText}>Voltar</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const SettingRow = ({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) => (
  <View style={styles.row}>
    <View style={{ flex: 1, paddingRight: 12 }}>
      <Text style={styles.rowTitle}>{label}</Text>
      <Text style={styles.rowText}>{value ? 'Ativado' : 'Desativado'}</Text>
    </View>
    <Switch value={value} onValueChange={onChange} trackColor={{ false: '#4b5563', true: COLORS.primary }} thumbColor="#fff" />
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  flex: { flex: 1 },
  container: { flexGrow: 1, paddingHorizontal: 16, paddingVertical: 16, alignItems: 'center' },
  header: { width: '100%', alignItems: 'center', marginBottom: 14 },
  title: { color: COLORS.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: COLORS.muted, fontSize: 13, marginTop: 4, textAlign: 'center' },
  card: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rowTitle: { color: COLORS.text, fontSize: 15, fontWeight: '700' },
  rowText: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  secondaryButton: {
    width: '100%',
    maxWidth: 520,
    marginTop: 14,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryButtonText: { color: COLORS.text, fontWeight: '600' },
});
