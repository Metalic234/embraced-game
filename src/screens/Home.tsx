import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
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
  const { t, lang, toggle } = useI18n();

  return (
    <View style={{ flex: 1, paddingHorizontal: 24 }}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>{t('kicker')}</Text>
          <Text style={styles.brand}>Embraced</Text>
          <Text style={styles.sub}>{t('homeSub')}</Text>
        </View>
        <Soft onPress={toggle} press="select">
          <View style={styles.langPill}>
            <Text
              style={[
                styles.langText,
                { color: lang === 'en' ? colors.text : colors.muted },
              ]}
            >
              EN
            </Text>
            <View style={styles.langDivider} />
            <Text
              style={[
                styles.langText,
                { color: lang === 'fa' ? colors.text : colors.muted },
              ]}
            >
              فا
            </Text>
          </View>
        </Soft>
      </View>

      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <ModeCard
          label={t('tagSocial')}
          title="Embraced"
          description={t('mafiaDesc')}
          meta={t('mafiaMeta')}
          colors={['rgba(255,92,138,0.30)', 'rgba(88,26,58,0.35)']}
          accent={colors.pink}
          icon={<Text style={{ fontSize: 22 }}>🌙</Text>}
          onPress={onMafia}
        />
        <ModeCard
          label={t('tagCards')}
          title={t('cardsTitle')}
          description={t('cardsDesc')}
          meta={t('cardsMeta')}
          colors={['rgba(167,139,250,0.28)', 'rgba(40,28,80,0.35)']}
          accent={colors.violet}
          icon={<Text style={{ fontSize: 22 }}>🃏</Text>}
          onPress={onCards}
        />
      </View>

      <Soft onPress={onDev} press="select">
        <View style={styles.devRow}>
          <View style={styles.devDot} />
          <Text style={styles.devText}>{t('devMode')}</Text>
          <Text style={styles.devArrow}>→</Text>
        </View>
      </Soft>
      <Text style={styles.footer}>{t('footer')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 18,
  },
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
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: colors.glassStrong,
    borderWidth: 1,
    borderColor: colors.stroke,
    marginTop: 4,
  },
  langText: {
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  langDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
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
    flexShrink: 1,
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
    flexShrink: 1,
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
