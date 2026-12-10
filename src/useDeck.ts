import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_CARDS } from './data';
import type { CardKind, GameCard } from './types';

const KEY = 'embraced.customCards.v1';

export function useDeck() {
  const [custom, setCustom] = useState<GameCard[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCustom(
            parsed.filter(
              (c): c is GameCard =>
                !!c && typeof c.text === 'string' && ['truth', 'secret', 'dare'].includes(c.kind)
            )
          );
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(custom)).catch(() => {});
  }, [custom, ready]);

  const addCard = useCallback((kind: CardKind, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const card: GameCard = {
      id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      kind,
      text: clean,
      custom: true,
    };
    setCustom((prev) => [card, ...prev]);
  }, []);

  const removeCard = useCallback((id: string) => {
    setCustom((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const resetCards = useCallback(() => setCustom([]), []);

  const deck = useMemo<GameCard[]>(() => [...custom, ...DEFAULT_CARDS], [custom]);

  return { deck, custom, addCard, removeCard, resetCards };
}
