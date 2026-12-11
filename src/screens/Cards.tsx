import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CARD_KINDS, kindColor, kindNameKey } from '../data';
import { digits, useI18n } from '../i18n';
import { colors, glow, radius } from '../theme';
import type { CardKind, GameCard } from '../types';
import { Btn, Chip, FlipCard, haptic, Header } from '../ui';

type Filter = 'all' | CardKind;

export default function Cards({ deck, onBack }: { deck: GameCard[]; onBack: () => void }) {
  const { t, lang } = useI18n();
  const [filter, setFilter] = useState<Filter>('all');
  const [card, setCard] = useState<GameCard | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [tossed, setTossed] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const pool = filter === 'all' ? deck : deck.filter((c) => c.kind === filter);

  const toss = () => {
    if (pool.length === 0) return;
    haptic('medium');
    const options = pool.length > 1 && card ? pool.filter((c) => c.id !== card.id) : pool;
    const pick = options[Math.floor(Math.random() * options.length)];
    setFlipped(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCard(pick);
      setFlipped(true);
      setTossed((n) => n + 1);
    }, 240);
  };

  const changeFilter = (next: Filter) => {
    setFilter(next);
    setFlipped(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCard(null), 240);
  };

  const accent = card ? kindColor(card.kind) : colors.violet;

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header
        title={t('cardsTitle')}
        onBack={onBack}
        right={
          <Text style={{ color: colors.muted, fontSize: 12.5 }}>{t('tossed', { n: tossed })}</Text>
        }
      />

      <Text style={styles.kicker}>{t('cardsKicker')}</Text>
      <Text style={styles.title}>{t('drawFate')}</Text>

      <View style={styles.filterRow}>
        <Chip
          label={t('allCards')}
          selected={filter === 'all'}
          color={colors.pink}
          right={digits(lang, deck.length)}
          onPress={() => changeFilter('all')}
        />
        {CARD_KINDS.map((k) => (
          <Chip
            key={k.id}
            label={t(k.nameKey)}
            selected={filter === k.id}
            color={k.color}
            right={digits(lang, deck.filter((c) => c.kind === k.id).length)}
            onPress={() => changeFilter(k.id)}
          />
        ))}
      </View>

      <View style={{ flex: 1, marginBottom: 18 }}>
        <FlipCard
          revealed={flipped}
          front={
            <LinearGradient
              colors={['rgba(167,139,250,0.20)', 'rgba(15,9,26,0.9)', 'rgba(255,92,138,0.16)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.face, { borderColor: colors.stroke }]}
            >
              <View style={styles.cardOrb} />
              <View style={styles.faceCenter}>
                <Text style={styles.cardMark}>E</Text>
                <View style={styles.dash} />
                <Text style={styles.faceLabel}>{t('tapToss')}</Text>
                <Text style={styles.faceHint}>{t('deckHint', { n: pool.length })}</Text>
              </View>
            </LinearGradient>
          }
          back={
            <View
              style={[
                styles.face,
                {
                  borderColor: accent,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  ...glow,
                  shadowColor: accent,
                },
              ]}
            >
              <View style={[styles.badge, { borderColor: accent }]}>
                <View style={[styles.badgeDot, { backgroundColor: accent }]} />
                <Text style={[styles.badgeText, { color: accent }]}>
                  {card ? t(kindNameKey(card.kind)).toUpperCase() : ''}
                </Text>
              </View>
              <ScrollView
                style={{ flexGrow: 0, maxHeight: 260 }}
                contentContainerStyle={{ paddingVertical: 18 }}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.cardText}>{card?.text ?? ''}</Text>
              </ScrollView>
              <Text style={styles.cardFooter}>
                {card?.custom ? t('yourCustom') : t('deckName')}
              </Text>
            </View>
          }
        />
      </View>

      <Btn
        label={tossed === 0 ? t('tossCard') : t('tossAgain')}
        onPress={toss}
        disabled={pool.length === 0}
        style={{ marginBottom: 8 }}
      />

      <View style={styles.legend}>
        {CARD_KINDS.map((k) => (
          <View key={k.id} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: k.color }]} />
            <Text style={styles.legendText}>{t(k.hintKey)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    marginTop: 10,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    paddingVertical: 16,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  face: {
    flex: 1,
    borderRadius: radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    overflow: 'hidden',
  },
  cardOrb: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(167,139,250,0.16)',
    top: -40,
    right: -70,
  },
  faceCenter: {
    alignItems: 'center',
  },
  cardMark: {
    color: 'rgba(246,241,250,0.9)',
    fontSize: 62,
    fontWeight: '800',
    letterSpacing: -2,
  },
  dash: {
    width: 34,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderRadius: 1,
    marginVertical: 16,
  },
  faceLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  faceHint: {
    color: 'rgba(167,156,182,0.8)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    maxWidth: 200,
    lineHeight: 19,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 28,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  cardText: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 34,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  cardFooter: {
    color: 'rgba(167,156,182,0.65)',
    fontSize: 11,
    letterSpacing: 0.6,
    position: 'absolute',
    bottom: 20,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  legendText: {
    color: 'rgba(167,156,182,0.7)',
    fontSize: 11,
  },
});
