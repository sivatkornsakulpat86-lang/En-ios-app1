import { TextStyle, useColorScheme } from 'react-native';
const light = { bg: '#F2F2F7', card: '#FFFFFF', ink: '#000000', ink2: 'rgba(60,60,67,0.6)', ink3: 'rgba(60,60,67,0.33)', line: 'rgba(60,60,67,0.12)', fill: 'rgba(118,118,128,0.12)', tint: '#007AFF', ok: '#248A3D', bad: '#D70015' };
const dark: typeof light = { bg: '#000000', card: '#1C1C1E', ink: '#FFFFFF', ink2: 'rgba(235,235,245,0.6)', ink3: 'rgba(235,235,245,0.3)', line: 'rgba(84,84,88,0.6)', fill: 'rgba(118,118,128,0.24)', tint: '#0A84FF', ok: '#30D158', bad: '#FF453A' };
export const type = {
  large: { fontSize: 34, lineHeight: 41, letterSpacing: 0.4, fontWeight: '400' },
  title: { fontSize: 22, lineHeight: 28, letterSpacing: -0.26, fontWeight: '500' },
  body: { fontSize: 17, lineHeight: 22, letterSpacing: -0.43, fontWeight: '400' },
  note: { fontSize: 13, lineHeight: 18, letterSpacing: -0.08, fontWeight: '400' },
} satisfies Record<string, TextStyle>;
export const spring = { dampingRatio: 1, duration: 350 };
export const useColors = () => (useColorScheme() === 'dark' ? dark : light);
