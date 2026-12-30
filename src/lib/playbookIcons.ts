import {
  Gem,
  Layers,
  Map as MapIcon,
  Megaphone,
  Rocket,
  ShieldCheck,
  Target,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

const PLAYBOOK_ICONS: Record<string, LucideIcon> = {
  Rocket,
  Megaphone,
  TrendingUp,
  Gem,
  ShieldCheck,
  Layers,
  Map: MapIcon,
  Target,
};

export function getPlaybookIcon(name: string): LucideIcon {
  return PLAYBOOK_ICONS[name] ?? Layers;
}
