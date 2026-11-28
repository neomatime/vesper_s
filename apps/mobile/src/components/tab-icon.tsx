import { SymbolView, type SymbolViewProps } from 'expo-symbols';

/** Tab-bar icon using platform symbols (SF Symbols on iOS, Material Symbols elsewhere). */
export function TabIcon({
  name,
  color,
}: {
  name: SymbolViewProps['name'];
  color: SymbolViewProps['tintColor'];
}) {
  return <SymbolView name={name} tintColor={color} size={24} />;
}
