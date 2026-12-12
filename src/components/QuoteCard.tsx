import { Pressable, StyleSheet, View } from 'react-native';
import { categoryLabel, Quote } from '../types/quote';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';

type QuoteCardProps = {
  quote: Quote;
  eyebrow: string;
  saved: boolean;
  saveEnabled: boolean;
  onToggleSave: (id: string) => void;
  onShare: (quote: Quote) => void;
};

export function QuoteCard({
  quote,
  eyebrow,
  saved,
  saveEnabled,
  onToggleSave,
  onShare,
}: QuoteCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.accentBar} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <AppText style={styles.category}>{categoryLabel(quote.category)}</AppText>
          <AppText style={styles.eyebrow}>{eyebrow}</AppText>
        </View>
        <AppText selectable style={styles.quote}>
          {quote.text}
        </AppText>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? '저장 해제' : '이 한 줄 저장'}
            accessibilityState={{ selected: saved, disabled: !saveEnabled }}
            disabled={!saveEnabled}
            onPress={() => onToggleSave(quote.id)}
            style={({ pressed }) => [
              styles.button,
              saved ? styles.saveOn : styles.saveOff,
              !saveEnabled && styles.buttonDisabled,
              pressed && saveEnabled && styles.pressed,
            ]}
          >
            <AppText style={[styles.saveLabel, saved && styles.saveLabelOn]}>
              {saved ? '저장됨' : '저장'}
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="이 한 줄 공유하기"
            onPress={() => onShare(quote)}
            style={({ pressed }) => [styles.button, styles.share, pressed && styles.pressed]}
          >
            <AppText style={styles.shareLabel}>공유하기</AppText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    shadowColor: '#2A2118',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 2,
  },
  accentBar: {
    width: 8,
    backgroundColor: colors.accent,
  },
  body: {
    flex: 1,
    paddingVertical: 26,
    paddingHorizontal: spacing.card,
    gap: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  category: {
    color: colors.accentInk,
    backgroundColor: colors.accentSoft,
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  eyebrow: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 18,
  },
  quote: {
    color: colors.ink,
    fontSize: 26,
    lineHeight: 40,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveOff: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.line,
  },
  saveOn: {
    backgroundColor: colors.accentInk,
  },
  share: {
    backgroundColor: colors.pill,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.72,
  },
  saveLabel: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  saveLabelOn: {
    color: colors.onInk,
  },
  shareLabel: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
});
