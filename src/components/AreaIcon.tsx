import {
  Briefcase,
  Building2,
  HelpCircle,
  Landmark,
  Lightbulb,
  Scale,
  ScrollText,
  UserCheck,
  Users,
} from 'lucide-react';

const ICONS: Record<string, typeof Briefcase> = {
  Briefcase,
  Building2,
  HelpCircle,
  Landmark,
  Lightbulb,
  Scale,
  ScrollText,
  UserCheck,
  Users,
};

export function AreaIcon({ name, className = 'h-6 w-6', strokeWidth = 1.5 }: { name: string; className?: string; strokeWidth?: number }) {
  const Icon = ICONS[name] || Scale;
  return <Icon className={className} strokeWidth={strokeWidth} />;
}
