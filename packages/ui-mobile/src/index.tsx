/**
 * Minimal VESPER S React Native UI foundation, styled from @vesper-s/design-tokens.
 * Platform-specific: web components live in @vesper-s/ui-web.
 */
import { colors, radii, semantic, spacing, typography } from '@vesper-s/design-tokens';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

export type HeadingLevel = 'title' | 'section';

export function Heading({
  level = 'title',
  style,
  ...props
}: TextProps & { level?: HeadingLevel }) {
  return <Text style={[level === 'title' ? styles.title : styles.section, style]} {...props} />;
}

export function BodyText({ muted, style, ...props }: TextProps & { muted?: boolean }) {
  return <Text style={[styles.body, muted && styles.muted, style]} {...props} />;
}

export function Eyebrow({ style, ...props }: TextProps) {
  return <Text style={[styles.eyebrow, style]} {...props} />;
}

export function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

export type ButtonVariant = 'primary' | 'secondary';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, variant = 'primary', disabled, style, ...props }: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.buttonPrimary : styles.buttonSecondary,
        pressed && { opacity: 0.85 },
        disabled && { opacity: 0.5 },
        style,
      ]}
      {...props}
    >
      <Text style={[styles.buttonLabel, { color: primary ? semantic.onAccent : semantic.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <Card style={styles.empty}>
      <Heading level="section">{title}</Heading>
      {description ? <BodyText muted>{description}</BodyText> : null}
      {children}
    </Card>
  );
}

export const mobileTheme = {
  colors: semantic,
  palette: colors,
  spacing,
  radii,
  typography,
} as const;

const styles = StyleSheet.create({
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '300',
    color: semantic.text,
  },
  section: {
    fontSize: typography.fontSize.lg,
    fontWeight: '400',
    color: semantic.text,
  },
  body: {
    fontSize: typography.fontSize.base,
    lineHeight: 22,
    color: semantic.text,
  },
  muted: {
    color: semantic.textMuted,
  },
  eyebrow: {
    fontSize: typography.fontSize.xs,
    fontWeight: '500',
    letterSpacing: typography.letterSpacing.eyebrow,
    textTransform: 'uppercase',
    color: colors.brand[700],
  },
  card: {
    backgroundColor: semantic.surface,
    borderColor: semantic.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.lg,
    padding: spacing[4],
    shadowColor: colors.charcoal[900],
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  button: {
    minHeight: 48,
    borderRadius: radii.md,
    paddingHorizontal: spacing[5],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  buttonPrimary: {
    backgroundColor: semantic.accent,
    borderColor: semantic.accent,
  },
  buttonSecondary: {
    backgroundColor: semantic.surface,
    borderColor: semantic.borderStrong,
  },
  buttonLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: '500',
  },
  empty: {
    gap: spacing[2],
  },
});
