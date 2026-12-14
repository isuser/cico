import { useState } from 'react';
import { View } from 'react-native';

import { CHART_HEIGHT } from '@/components/dashboard/week-bar-chart';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Units, WeightLog } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/i18n/context';
import { formatMonthDay, parseISODate } from '@/lib/date';
import { kgToLbs } from '@/lib/units';

const DOT_SIZE = 10;
const Y_AXIS_WIDTH = 40;
/** Smallest y-axis span (in the display unit), so a flat or single-entry history isn't stretched edge to edge. */
const MIN_Y_SPAN = 2;

type Point = { date: string; time: number; value: number };

function formatWeight(value: number): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

/** Every logged weight plotted against its date, oldest on the left and the latest highlighted. */
export function WeightScatterChart({
  weightHistory,
  units,
}: {
  /** Oldest to newest, weights in kg. */
  weightHistory: WeightLog[];
  units: Units;
}) {
  const { t } = useTranslation();
  const isImperial = units === 'imperial';
  const unit = isImperial ? 'lbs' : 'kg';
  const points: Point[] = weightHistory.map((log) => ({
    date: log.date,
    time: parseISODate(log.date).getTime(),
    value: isImperial ? kgToLbs(log.weight) : log.weight,
  }));
  const isEmpty = points.length === 0;

  return (
    <ThemedView type="accentSoft" style={{ borderRadius: Spacing.five, padding: Spacing.three }}>
      <ThemedText type="bold" style={{ fontSize: 16, lineHeight: 20, marginBottom: Spacing.three }}>
        {t('dashboard.weightChart.title')}
      </ThemedText>

      {isEmpty ? (
        <ThemedText
          type="default"
          themeColor="textSecondary"
          style={{ textAlign: 'center', marginVertical: Spacing.four }}>
          {t('dashboard.weightChart.emptyState')}
        </ThemedText>
      ) : (
        <ScatterPlot points={points} unit={unit} />
      )}
    </ThemedView>
  );
}

/** Non-empty `points`, oldest to newest, in the display unit. */
function ScatterPlot({ points, unit }: { points: Point[]; unit: string }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [plotWidth, setPlotWidth] = useState(0);

  const first = points[0];
  const latest = points[points.length - 1];

  const values = points.map((p) => p.value);
  let yMin = Math.min(...values);
  let yMax = Math.max(...values);
  if (yMax - yMin < MIN_Y_SPAN) {
    const mid = (yMin + yMax) / 2;
    yMin = mid - MIN_Y_SPAN / 2;
    yMax = mid + MIN_Y_SPAN / 2;
  } else {
    const pad = (yMax - yMin) * 0.1;
    yMin -= pad;
    yMax += pad;
  }
  const yTicks = [yMax, (yMin + yMax) / 2, yMin];

  const timeSpan = latest.time - first.time;
  const xUsable = Math.max(0, plotWidth - DOT_SIZE);
  const yUsable = CHART_HEIGHT - DOT_SIZE;
  const spansYears = first.date.slice(0, 4) !== latest.date.slice(0, 4);
  // `|| 0` turns a rounded -0 into 0, so a tiny loss doesn't render as "-0".
  const change = Math.round((latest.value - first.value) * 10) / 10 || 0;

  return (
    <>
      <View style={{ flexDirection: 'row', height: CHART_HEIGHT }}>
        <View style={{ width: Y_AXIS_WIDTH, justifyContent: 'space-between' }}>
          {yTicks.map((tick, i) => (
            <ThemedText
              key={i}
              type="label"
              themeColor="textSecondary"
              // Nudge the outer labels so their midline sits on the top/bottom gridline.
              style={{ marginTop: i === 0 ? -8 : 0, marginBottom: i === 2 ? -8 : 0 }}>
              {formatWeight(tick)}
            </ThemedText>
          ))}
        </View>
        <View
          style={{ flex: 1 }}
          onLayout={(e) => setPlotWidth(e.nativeEvent.layout.width)}>
          {yTicks.map((_, i) => (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: (i * CHART_HEIGHT) / 2 - (i === 2 ? 1 : 0),
                height: 1,
                backgroundColor: theme.border,
              }}
            />
          ))}
          {plotWidth > 0 &&
            points.map((point) => {
              const x = timeSpan === 0 ? 0.5 : (point.time - first.time) / timeSpan;
              const y = (point.value - yMin) / (yMax - yMin);
              const isLatest = point === latest;
              return (
                <View
                  key={point.date}
                  style={{
                    position: 'absolute',
                    left: x * xUsable,
                    top: (1 - y) * yUsable,
                    width: DOT_SIZE,
                    height: DOT_SIZE,
                    borderRadius: DOT_SIZE / 2,
                    backgroundColor: theme.accent,
                    opacity: isLatest ? 1 : 0.35,
                  }}
                />
              );
            })}
        </View>
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: timeSpan === 0 ? 'center' : 'space-between',
          marginTop: Spacing.two,
          marginLeft: Y_AXIS_WIDTH,
        }}>
        <ThemedText type="label" themeColor="textSecondary">
          {formatMonthDay(first.date, t, spansYears)}
        </ThemedText>
        {timeSpan > 0 ? (
          <ThemedText type="label" themeColor="textSecondary">
            {formatMonthDay(latest.date, t, spansYears)}
          </ThemedText>
        ) : null}
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: Spacing.four,
          paddingTop: Spacing.three,
          borderTopWidth: 1,
          borderTopColor: theme.border,
        }}>
        <View>
          <ThemedText type="label" themeColor="textSecondary">
            {t('dashboard.weightChart.latest')}
          </ThemedText>
          <ThemedText type="stat">
            {t('dashboard.weightChart.value', { value: formatWeight(latest.value), unit })}
          </ThemedText>
        </View>
        {points.length > 1 ? (
          <View style={{ alignItems: 'flex-end' }}>
            <ThemedText type="label" themeColor="textSecondary">
              {t('dashboard.weightChart.change', { date: formatMonthDay(first.date, t, spansYears) })}
            </ThemedText>
            <ThemedText type="stat">
              {change > 0 ? '+' : ''}
              {t('dashboard.weightChart.value', { value: formatWeight(change), unit })}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </>
  );
}
