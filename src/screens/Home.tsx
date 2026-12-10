import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, glow, radius } from '../theme';
import { Soft } from '../ui';

type ModeCardProps = {
  label: string;
  title: string;
  description: string;
  meta: string;
  colors: readonly [string, string];
  accent: string;
  icon: ReactNode;
  onPress: () => void;
};

function ModeCard({ label, title, description, meta, colors: tint, accent, icon, onPress }: ModeCardProps) {
  return (
    <Soft onPress={onPress} press="medium">
      <View style={[styles.cardWrap, glow]}>
        <LinearGradient
          colors={tint}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={[styles.orb, { backgroundColor: accent }]} />
          <View style={styles.cardTop}>
            <View style={styles.cardIcon}>{icon}</View>
            <Text style={styles.cardLabel}>{label}</Text>
          </View>
          <View style={{ flex: 1, justifyContent: 'flex-end' }}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardText}>{description}</Text>
            <View style={styles.cardBottom}>
              <Text style={[styles.meta, { color: accent }]}>{meta}</Text>
              <View style={styles.arrow}>
                <Text style={{ color: colors.text, fontSize: 17, marginTop: -2 }}>→</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    </Soft>
  );
}

export default function Home({
  onMafia,
  onCards,
  onDev,
}: {
  onMafia: () => void;
  onCards: () => void;
  onDev: () => void;
}) {
  return (
    <View style={{ flex: 1, paddingHorizontal: 24 }}>
      <View style={{ marginTop: 18 }}>
        <Text style={styles.kicker}>FOR FRIENDS WHO TALK</Text>
        <Text style={styles.brand}>Embraced</Text>
        <Text style={styles.sub}>Two ways to get closer tonight.</Text>
      </View>

      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <ModeCard
          label="SOCIAL DEDUCTION"
          title="Embraced"
          description="One group. Hidden roles. Find who is not on your side."
          meta="3 – 10 players · one phone"
          colors={['rgba(255,92,138,0.30)', 'rgba(88,26,58,0.35)']}
          accent={colors.pink}
          icon={<Text style={{ fontSize: 22 }}>🌙</Text>}
          onPress={onMafia}
        />
        <ModeCard
          label="TRUTH · SECRET · DARE"
          title="Toss & Card"
          description="Toss a card. Do what it says. No plan, no escape."
          meta="Any group · always endless"
          colors={['rgba(167,139,250,0.28)', 'rgba(40,28,80,0.35)']}
          accent={colors.violet}
          icon={<Text style={{ fontSize: 22 }}>🃏</Text>}
          onPress={onCards}
        />
      </View>

      <Soft onPress={onDev} press="select">
        <View style={styles.devRow}>
          <View style={styles.devDot} />
          <Text style={styles.devText}>Developer mode</Text>
          <Text style={styles.devArrow}>→</Text>
        </View>
      </Soft>
      <Text style={styles.footer}>Play safe. Keep it kind. Pass the phone.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.4,
  },
  brand: {
    color: colors.text,
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -1.4,
    marginTop: 6,
  },
  sub: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 6,
  },
  cardWrap: {
    borderRadius: radius.xl,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 22,
    height: 218,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    right: -40,
    top: -60,
    opacity: 0.16,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    color: colors.muted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cardText: {
    color: 'rgba(246,241,250,0.72)',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  meta: {
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  arrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  devRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  devDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.mint,
  },
  devText: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  devArrow: {
    color: colors.muted,
    fontSize: 16,
  },
  footer: {
    color: 'rgba(167,156,182,0.6)',
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 6,
  },
});
