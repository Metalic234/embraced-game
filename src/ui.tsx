import * as Haptics from 'expo-haptics';
import { ReactNode, useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { colors, glow, radius } from './theme';

export function haptic(kind: 'light' | 'medium' | 'select' = 'light') {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'select') {
      Haptics.selectionAsync().catch(() => {});
    } else if (kind === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  } catch {
    // Haptics are a nice extra. Never block the game.
  }
}

type SoftProps = {
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  press?: 'light' | 'medium' | 'select';
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Soft({ onPress, children, style, disabled, press = 'light' }: SoftProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (value: number) =>
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      friction: 7,
      tension: 140,
    }).start();

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={() => to(0.965)}
      onPressOut={() => to(1)}
      onPress={() => {
        haptic(press);
        onPress?.();
      }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

type BtnProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'ghost';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Btn({ label, onPress, variant = 'primary', disabled, style }: BtnProps) {
  const base: ViewStyle =
    variant === 'primary'
      ? { backgroundColor: colors.pink, shadowColor: colors.pink, shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6 }
      : variant === 'soft'
        ? { backgroundColor: colors.glassStrong, borderWidth: 1, borderColor: colors.stroke }
        : { backgroundColor: 'transparent' };

  const textColor =
    variant === 'primary' ? '#2B0713' : variant === 'soft' ? colors.text : colors.muted;

  return (
    <Soft onPress={onPress} disabled={disabled} style={style} press="medium">
      <View
        style={[
          {
            height: 58,
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: disabled ? 0.4 : 1,
          },
          base,
        ]}
      >
        <Text
          style={{
            color: textColor,
            fontSize: variant === 'primary' ? 17 : 16,
            fontWeight: '700',
            letterSpacing: 0.2,
          }}
        >
          {label}
        </Text>
      </View>
    </Soft>
  );
}

type ChipProps = {
  label: string;
  selected?: boolean;
  color?: string;
  onPress?: () => void;
  right?: string;
};

export function Chip({ label, selected, color = colors.violet, onPress, right }: ChipProps) {
  return (
    <Soft onPress={onPress} press="select">
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 11,
          height: 40,
          borderRadius: 20,
          backgroundColor: selected ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.04)',
          borderWidth: 1,
          borderColor: selected ? color : colors.stroke,
        }}
      >
        <View
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: selected ? color : 'rgba(255,255,255,0.25)',
          }}
        />
        <Text
          style={{
            color: selected ? colors.text : colors.muted,
            fontSize: 13.5,
            fontWeight: '600',
          }}
        >
          {label}
        </Text>
        {right ? (
          <Text style={{ color: colors.muted, fontSize: 12 }}>{right}</Text>
        ) : null}
      </View>
    </Soft>
  );
}

export function Header({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <View
      style={{
        height: 52,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <View style={{ width: 92 }}>
        {onBack ? (
          <Soft onPress={onBack} press="select">
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: colors.glass,
                borderWidth: 1,
                borderColor: colors.stroke,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: colors.text, fontSize: 20, marginTop: -2 }}>‹</Text>
            </View>
          </Soft>
        ) : null}
      </View>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', letterSpacing: 0.3 }}>
        {title}
      </Text>
      <View style={{ width: 92, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export function FlipCard({
  revealed,
  front,
  back,
  style,
  onFlipEnd,
}: {
  revealed: boolean;
  front: ReactNode;
  back: ReactNode;
  style?: StyleProp<ViewStyle>;
  onFlipEnd?: () => void;
}) {
  const anim = useRef(new Animated.Value(revealed ? 1 : 0)).current;
  const onFlipEndRef = useRef(onFlipEnd);
  onFlipEndRef.current = onFlipEnd;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: revealed ? 1 : 0,
      useNativeDriver: true,
      friction: 9,
      tension: 45,
    }).start(({ finished }) => {
      if (finished) onFlipEndRef.current?.();
    });
  }, [revealed, anim]);

  const frontRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  return (
    <View style={[{ flex: 1 }, style]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backfaceVisibility: 'hidden', transform: [{ perspective: 1400 }, { rotateY: frontRotate }] },
        ]}
      >
        {front}
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backfaceVisibility: 'hidden', transform: [{ perspective: 1400 }, { rotateY: backRotate }] },
        ]}
      >
        {back}
      </Animated.View>
    </View>
  );
}

export function Glass({
  children,
  style,
  strong,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  strong?: boolean;
}) {
  return (
    <View
      style={[
        {
          backgroundColor: strong ? colors.glassStrong : colors.glass,
          borderWidth: 1,
          borderColor: colors.stroke,
          borderRadius: radius.lg,
          ...glow,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
