import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CARD_KINDS } from '../data';
import { colors, glow, radius } from '../theme';
import type { CardKind, GameCard } from '../types';
import { Btn, Chip, Glass, Header, Soft } from '../ui';

export default function Dev({
  custom,
  addCard,
  removeCard,
  resetCards,
  onBack,
}: {
  custom: GameCard[];
  addCard: (kind: CardKind, text: string) => void;
  removeCard: (id: string) => void;
  resetCards: () => void;
  onBack: () => void;
}) {
  const [kind, setKind] = useState<CardKind>('truth');
  const [text, setText] = useState('');
  const [confirm, setConfirm] = useState(false);

  const save = () => {
    if (!text.trim()) return;
    addCard(kind, text);
    setText('');
    setConfirm(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={{ flex: 1, paddingHorizontal: 22 }}>
        <Header
          title="Developer mode"
          onBack={onBack}
          right={<Text style={{ color: colors.mint, fontSize: 12, fontWeight: '700' }}>DEV</Text>}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
          <Text style={styles.kicker}>CARD LAB</Text>
          <Text style={styles.title}>Write your own cards</Text>
          <Text style={styles.sub}>
            New cards go into the same deck. They stay on this device.
          </Text>

          <Text style={styles.label}>CARD TYPE</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
            {CARD_KINDS.map((k) => (
              <Chip
                key={k.id}
                label={k.label}
                selected={kind === k.id}
                color={k.color}
                onPress={() => setKind(k.id)}
              />
            ))}
          </View>

          <Text style={styles.label}>CARD TEXT</Text>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Say or do something brave…"
            placeholderTextColor="rgba(167,156,182,0.7)"
            style={styles.input}
            multiline
            maxLength={160}
            textAlignVertical="top"
          />
          <Text style={styles.counter}>{text.length} / 160</Text>

          <Btn label="Add card" onPress={save} disabled={!text.trim()} style={{ marginTop: 4 }} />

          <View style={styles.sectionRow}>
            <Text style={styles.label}>YOUR CARDS</Text>
            <Text style={styles.count}>{custom.length}</Text>
          </View>

          {custom.length === 0 ? (
            <Glass style={{ padding: 16 }}>
              <Text style={styles.empty}>
                Nothing here yet. Add your first card above and it shows up in Toss & Card.
              </Text>
            </Glass>
          ) : (
            <View style={{ gap: 8 }}>
              {custom.map((c) => (
                <View key={c.id} style={styles.cardRow}>
                  <View
                    style={[
                      styles.kindBar,
                      { backgroundColor: CARD_KINDS.find((k) => k.id === c.kind)?.color ?? colors.violet },
                    ]}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardKind}>{c.kind.toUpperCase()}</Text>
                    <Text style={styles.cardText}>{c.text}</Text>
                  </View>
                  <Soft onPress={() => removeCard(c.id)} press="select">
                    <View style={styles.deleteBtn}>
                      <Text style={{ color: colors.muted, fontSize: 16 }}>×</Text>
                    </View>
                  </Soft>
                </View>
              ))}

              <Soft
                onPress={() => {
                  if (confirm) {
                    resetCards();
                    setConfirm(false);
                  } else {
                    setConfirm(true);
                  }
                }}
                press="select"
              >
                <View style={styles.resetRow}>
                  <Text style={{ color: confirm ? colors.danger : colors.muted, fontSize: 13 }}>
                    {confirm ? 'Tap again to delete all custom cards' : 'Delete all custom cards'}
                  </Text>
                </View>
              </Soft>
            </View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.mint,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    marginTop: 10,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  sub: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 22,
  },
  label: {
    color: colors.muted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginBottom: 10,
  },
  input: {
    minHeight: 108,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 16,
    color: colors.text,
    fontSize: 16,
    lineHeight: 22,
  },
  counter: {
    color: 'rgba(167,156,182,0.6)',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 6,
    marginBottom: 16,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
  },
  count: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  empty: {
    color: 'rgba(167,156,182,0.8)',
    fontSize: 13.5,
    lineHeight: 20,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radius.md,
    padding: 14,
    ...glow,
  },
  kindBar: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: 2,
  },
  cardKind: {
    color: colors.muted,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  cardText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetRow: {
    paddingVertical: 14,
    alignItems: 'center',
  },
});
