import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/i18n/context';

/**
 * Centered "You've reached your calorie goal" card over the CICO screen.
 *
 * Rendered as an in-screen overlay rather than a native <Modal> or Alert.alert on purpose: it
 * appears right after the add-food / edit-entry sheet (itself a <Modal>) closes, and on iOS a
 * second native presentation started while the first is still animating out can silently fail.
 */
export function GoalReachedAlert({ visible, onDismiss }: { visible: boolean; onDismiss: () => void }) {
  const theme = useTheme();
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <View
      accessibilityViewIsModal
      style={[
        StyleSheet.absoluteFill,
        {
          justifyContent: 'center',
          padding: Spacing.four,
          backgroundColor: 'rgba(0,0,0,0.4)',
        },
      ]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
      <ThemedView
        accessibilityRole="alert"
        style={{
          borderRadius: Spacing.five,
          padding: Spacing.four,
          gap: Spacing.three,
          alignItems: 'center',
        }}>
        <ThemedView
          type="accentSoft"
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <ThemedText type="stat" style={{ fontSize: 32, lineHeight: 40, color: theme.success }}>
            ✓
          </ThemedText>
        </ThemedView>
        <ThemedText type="subtitle" style={{ fontSize: 24, lineHeight: 32, textAlign: 'center' }}>
          {t('cico.goalReached.title')}
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {t('cico.goalReached.message')}
        </ThemedText>
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          style={{
            alignSelf: 'stretch',
            backgroundColor: theme.accent,
            paddingVertical: Spacing.three,
            borderRadius: Spacing.three,
            alignItems: 'center',
            marginTop: Spacing.two,
          }}>
          <ThemedText type="default" style={{ color: '#ffffff' }}>
            {t('common.ok')}
          </ThemedText>
        </Pressable>
      </ThemedView>
    </View>
  );
}
