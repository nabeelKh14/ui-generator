export const colors = {
  bgPrimary: "#F5F0E8",
  bgHighlight: "rgba(192, 57, 43, 0.08)",
  redPrimary: "#C0392B",
  redAccent: "#E74C3C",
  blueData: "#2E86C1",
  tealData: "#1ABC9C",
  grayLine: "#9B9B9B",
  grayDot: "#AAAAAA",
  textHeadline: "#1A1A1A",
  textSubhead: "#6B6B6B",
  textAnnotation: "#C0392B",
  borderTop: "#C0392B",
  white: "#FFFFFF",
} as const;

export const fonts = {
  serif: 'Georgia, "Playfair Display", serif',
  sans: '"Inter", "DM Sans", sans-serif',
} as const;

export const spacing = {
  cardPadH: 56,
  cardPadV: 48,
  chartLeft: 160,
  chartRight: 40,
  chartTop: 40,
  chartBottom: 60,
} as const;

export const typography = {
  title: {
    fontFamily: fonts.serif,
    fontSize: 32,
    fontWeight: 700 as const,
    color: colors.textHeadline,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: 400 as const,
    color: colors.textSubhead,
  },
  axisLabel: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: 400 as const,
    color: colors.textSubhead,
  },
  callout: {
    fontFamily: fonts.sans,
    fontSize: 26,
    fontWeight: 800 as const,
    color: colors.redPrimary,
  },
  annotation: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: 600 as const,
    color: colors.redAccent,
  },
} as const;
