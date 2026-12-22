import React from 'react';
import {
  Droplet,
  Zap,
  Hammer,
  Wrench,
  Wind,
  Refrigerator,
  Disc,
  Cpu,
  Paintbrush,
  Sparkles,
  ShieldAlert,
  Armchair,
  Waves,
  Lock,
  Home,
  Sliders,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface Props {
  name: string;
  className?: string;
}

export const CategoryIcon: React.FC<Props> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'Droplet':
      return <Droplet className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Hammer':
      return <Hammer className={className} />;
    case 'Wrench':
      return <Wrench className={className} />;
    case 'Wind':
      return <Wind className={className} />;
    case 'Refrigerator':
      return <Refrigerator className={className} />;
    case 'Disc':
      return <Disc className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Paintbrush':
      return <Paintbrush className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} />;
    case 'Armchair':
      return <Armchair className={className} />;
    case 'Waves':
      return <Waves className={className} />;
    case 'Lock':
      return <Lock className={className} />;
    case 'Home':
      return <Home className={className} />;
    default:
      return <Wrench className={className} />;
  }
};
