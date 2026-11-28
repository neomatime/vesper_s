import { mobileTheme } from '@vesper-s/ui-mobile';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

/** Standard scrollable screen container with VESPER S spacing and background. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  content: {
    padding: mobileTheme.spacing[5],
    gap: mobileTheme.spacing[4],
  },
});
