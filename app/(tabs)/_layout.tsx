import { Tabs } from 'expo-router/js-tabs';
import { GlassTabBar } from '../../src/components/GlassTabBar';
export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={p => <GlassTabBar {...(p as any)} />}>
      {['index', 'grammar', 'vocabulary', 'practice'].map(n => <Tabs.Screen key={n} name={n} />)}
    </Tabs>
  );
}
