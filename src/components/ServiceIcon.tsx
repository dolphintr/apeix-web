import React from 'react';
import {
  BarChart3,
  Code2,
  Globe,
  Layers,
  Palette,
  Server,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Zap,
} from 'lucide-react';
import type { ServiceIconName } from '../types/cms';

export const SERVICE_ICON_OPTIONS: { value: ServiceIconName; label: string }[] = [
  { value: 'Globe', label: 'Web / Küre' },
  { value: 'Layers', label: 'Platform / Katman' },
  { value: 'ShoppingCart', label: 'E-Ticaret / Sepet' },
  { value: 'Smartphone', label: 'Mobil / QR' },
  { value: 'Server', label: 'Sunucu / Sistem' },
  { value: 'Zap', label: 'Hız / Performans' },
  { value: 'BarChart3', label: 'Analitik / Grafik' },
  { value: 'ShieldCheck', label: 'Güvenlik / Onay' },
  { value: 'Palette', label: 'Tasarım / Arayüz' },
  { value: 'Code2', label: 'Yazılım / Kod' },
];

export const ServiceIcon: React.FC<{ name: ServiceIconName; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'ShoppingCart':
      return <ShoppingCart className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Server':
      return <Server className={className} />;
    case 'BarChart3':
      return <BarChart3 className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Code2':
      return <Code2 className={className} />;
    case 'Globe':
    default:
      return <Globe className={className} />;
  }
};
