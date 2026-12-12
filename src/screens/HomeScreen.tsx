import { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QuoteCard } from '../components/QuoteCard';
import { quotes } from '../data/quotes';
import { loadFavoriteIds, saveFavoriteIds } from '../storage/favorites';
import { colors, spacing } from '../theme';
import { CATEGORIES, CategoryId, categoryLabel, Quote } from '../types/quote';
import { dailyIndex, formatKoreanDate } from '../utils/dailyQuote';

type FilterId = CategoryId | 'all';
type ViewMode = 'today' | 'saved';

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: '전체' },
  ...CATEGORIES,
];

async function copyMessage(message: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(message);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [today] = useState(() => new Date());
  const [filter, setFilter] = useState<FilterId>('all');
  const [mode, setMode] = useState<ViewMode>('today');
  const [offset, setOffset] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    loadFavoriteIds()
      .then((ids) => {
        if (!active) {
          return;
        }
        if (ids) {
          const known = new Set(quotes.map((quote) => quote.id));
          setFavoriteIds(ids.filter((id) => known.has(id)));
          setCanPersist(true);
        }
      })
      .finally(() => {
        if (active) {
          setStorageReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!canPersist) {
      return;
    }
    saveFavoriteIds(favoriteIds).catch(() => {
      // Keep the on-screen toggle even if the device cannot write storage.
    });
  }, [canPersist, favoriteIds]);

  const todayPool = useMemo(
    () => quotes.filter((quote) => filter === 'all' || quote.category === filter),
    [filter],
  );

  const savedPool = useMemo(
    () =>
      quotes.filter(
        (quote) =>
          favoriteIds.includes(quote.id) && (filter === 'all' || quote.category === filter),
      ),
    [favoriteIds, filter],
  );

  const baseIndex = dailyIndex(todayPool.length, today, filter);
  const shownIndex = todayPool.length === 0 ? 0 : (baseIndex + offset) % todayPool.length;
  const todayQuote = todayPool[shownIndex];
  const savedCount = favoriteIds.length;

  function selectFilter(next: FilterId) {
    setFilter(next);
    setOffset(0);
    setNotice(null);
  }

  function selectMode(next: ViewMode) {
    setMode(next);
    setNotice(null);
  }

  function toggleSave(id: string) {
    if (!storageReady) {
      return;
    }
    setFavoriteIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function shareQuote(quote: Quote) {
    const message = `${quote.text}\n\n${categoryLabel(quote.category)} · 아침 한 줄`;
    try {
      const result = await Share.share({ title: '아침 한 줄', message });
      if (result?.action === Share.dismissedAction) {
        return;
      }
      setNotice(null);
    } catch {
      const copied = await copyMessage(message);
      if (copied) {
        setNotice('공유 시트를 열 수 없어 문장을 복사했어요.');
        return;
      }
      if (Platform.OS === 'web') {
        setNotice('공유 시트를 열 수 없어요. 문장을 선택해 복사해 주세요.');
        return;
      }
      Alert.alert('공유할 수 없어요', '이 기기에서는 공유 시트를 열지 못했습니다.');
    }
  }

  function showAnother() {
    if (todayPool.length <= 1) {
      return;
    }
    setOffset((current) => (current + 1) % todayPool.length);
    setNotice(null);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
      showsVerticalScrollIndicator={false}
    >
      <AppText style={styles.date}>{formatKoreanDate(today)}</AppText>
      <AppText accessibilityRole="header" style={styles.title}>
        아침 한 줄
      </AppText>
      <AppText style={styles.subtitle}>막막한 아침에, 필요한 한 줄만.</AppText>

      <View style={styles.pills}>
        {FILTERS.map((item) => {
          const selected = item.id === filter;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => selectFilter(item.id)}
              style={[styles.pill, selected && styles.pillSelected]}
            >
              <AppText style={[styles.pillLabel, selected && styles.pillLabelSelected]}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.segment}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: mode === 'today' }}
          onPress={() => selectMode('today')}
          style={[styles.segmentItem, mode === 'today' && styles.segmentItemOn]}
        >
          <AppText style={[styles.segmentLabel, mode === 'today' && styles.segmentLabelOn]}>
            오늘의 한 줄
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: mode === 'saved' }}
          onPress={() => selectMode('saved')}
          style={[styles.segmentItem, mode === 'saved' && styles.segmentItemOn]}
        >
          <AppText style={[styles.segmentLabel, mode === 'saved' && styles.segmentLabelOn]}>
            {storageReady ? `저장함 ${savedCount}` : '저장함'}
          </AppText>
        </Pressable>
      </View>

      {notice ? (
        <AppText accessibilityLiveRegion="polite" style={styles.notice}>
          {notice}
        </AppText>
      ) : null}

      {mode === 'today' ? (
        <TodayView
          quote={todayQuote}
          offset={offset}
          poolSize={todayPool.length}
        saved={todayQuote ? favoriteIds.includes(todayQuote.id) : false}
        saveEnabled={storageReady}
        onToggleSave={toggleSave}
        onShare={shareQuote}
        onAnother={showAnother}
          onBackToToday={() => {
            setOffset(0);
            setNotice(null);
          }}
      />
      ) : (
        <SavedView
          ready={storageReady}
          quotes={savedPool}
          hasAnySaved={savedCount > 0}
          favoriteIds={favoriteIds}
          onToggleSave={toggleSave}
          onShare={shareQuote}
        />
      )}
    </ScrollView>
  );
}

type TodayViewProps = {
  quote: Quote | undefined;
  offset: number;
  poolSize: number;
  saved: boolean;
  saveEnabled: boolean;
  onToggleSave: (id: string) => void;
  onShare: (quote: Quote) => void;
  onAnother: () => void;
  onBackToToday: () => void;
};

function TodayView({
  quote,
  offset,
  poolSize,
  saved,
  saveEnabled,
  onToggleSave,
  onShare,
  onAnother,
  onBackToToday,
}: TodayViewProps) {
  if (!quote) {
    return <AppText style={styles.emptyBody}>이 분류에는 아직 한 줄이 없어요.</AppText>;
  }

  const browsing = offset !== 0;
  const place = poolSize === 0 ? 0 : (offset % poolSize) + 1;

  return (
    <View style={styles.section}>
      <QuoteCard
        quote={quote}
        eyebrow={browsing ? '둘러보기' : '오늘의 한 줄'}
        saved={saved && saveEnabled}
        saveEnabled={saveEnabled}
        onToggleSave={onToggleSave}
        onShare={onShare}
      />
      <AppText style={styles.position}>
        {place} / {poolSize}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: poolSize <= 1 }}
        disabled={poolSize <= 1}
        onPress={onAnother}
        style={({ pressed }) => [
          styles.another,
          poolSize <= 1 && styles.buttonDisabled,
          pressed && poolSize > 1 && styles.pressed,
        ]}
      >
        <AppText style={styles.anotherLabel}>다른 한 줄 보기</AppText>
      </Pressable>
      {browsing ? (
        <Pressable accessibilityRole="button" onPress={onBackToToday} style={styles.backLink}>
          <AppText style={styles.backLabel}>오늘 한 줄로</AppText>
        </Pressable>
      ) : null}
      <AppText style={styles.hint}>
        {poolSize <= 1
          ? '이 분류에는 한 줄만 있어요.'
          : '같은 날짜, 같은 분류에서는 같은 한 줄이 열려요.'}
      </AppText>
    </View>
  );
}

type SavedViewProps = {
  ready: boolean;
  quotes: Quote[];
  hasAnySaved: boolean;
  favoriteIds: string[];
  onToggleSave: (id: string) => void;
  onShare: (quote: Quote) => void;
};

function SavedView({
  ready,
  quotes: savedQuotes,
  hasAnySaved,
  favoriteIds,
  onToggleSave,
  onShare,
}: SavedViewProps) {
  if (!ready) {
    return <AppText style={styles.hint}>저장한 한 줄을 불러오는 중이에요.</AppText>;
  }

  if (savedQuotes.length === 0) {
    return (
      <View style={styles.empty}>
        <AppText style={styles.emptyTitle}>
          {hasAnySaved ? '이 분류에는 저장한 한 줄이 없어요' : '아직 저장한 한 줄이 없어요'}
        </AppText>
        <AppText style={styles.emptyBody}>
          {hasAnySaved
            ? '다른 분류를 눌러 보거나, 전체에서 모아 둔 문장을 확인해 보세요.'
            : '마음에 남는 문장에서 저장을 눌러 두면, 여기에 모여요.'}
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.savedList}>
      {savedQuotes.map((quote) => (
        <QuoteCard
          key={quote.id}
          quote={quote}
          eyebrow="저장함"
          saved={favoriteIds.includes(quote.id)}
          saveEnabled
          onToggleSave={onToggleSave}
          onShare={onShare}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    paddingTop: 12,
    gap: 8,
  },
  date: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 20,
  },
  title: {
    color: colors.ink,
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '700',
    letterSpacing: -0.6,
    marginTop: 4,
  },
  subtitle: {
    color: colors.inkSoft,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 4,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 18,
    paddingBottom: 4,
  },
  pill: {
    backgroundColor: colors.pill,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 40,
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: colors.ink,
  },
  pillLabel: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  pillLabelSelected: {
    color: colors.onInk,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.pill,
    borderRadius: 16,
    padding: 4,
    marginTop: 16,
  },
  segmentItem: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemOn: {
    backgroundColor: colors.paper,
  },
  segmentLabel: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  segmentLabelOn: {
    color: colors.ink,
  },
  section: {
    marginTop: 16,
    gap: 12,
  },
  position: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
  },
  another: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anotherLabel: {
    color: colors.onInk,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  backLink: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backLabel: {
    color: colors.accentInk,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  hint: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 4,
  },
  notice: {
    marginTop: 14,
    backgroundColor: colors.accentSoft,
    color: colors.accentInk,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.8,
  },
  savedList: {
    marginTop: 16,
    gap: 14,
  },
  empty: {
    marginTop: 28,
    backgroundColor: colors.paper,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    gap: 8,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
  },
  emptyBody: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 23,
  },
});
