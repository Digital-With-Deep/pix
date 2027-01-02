'use client';
import {
  ArrowDownToLineIcon, ArrowLeftRightIcon, ArrowUpFromLineIcon, BellIcon, BookIcon, BookOpenIcon, BotIcon, BuildingIcon, CalculatorIcon, CalendarCheckIcon, CalendarIcon, ChartColumnIcon, ChartPieIcon, CheckCheckIcon, CreditCardIcon,
  FileTextIcon, GaugeIcon, GiftIcon, HandCoinsIcon, HandshakeIcon, HeartHandshakeIcon, HeartIcon, HouseIcon, KeyIcon, LandmarkIcon, LayoutListIcon, ListChecksIcon, ListTreeIcon, LockIcon, LogsIcon, MapPinIcon, PackageIcon, PercentIcon, PiggyBankIcon,
  PlugIcon, ReceiptIcon, ReceiptTextIcon, RepeatIcon, ScaleIcon, SettingsIcon, ShieldCheckIcon, ShieldIcon, SlidersHorizontalIcon, SmartphoneIcon, SparklesIcon, SquarePenIcon, StoreIcon, TagIcon, TagsIcon, TrendingUpIcon, TruckIcon, UserRoundIcon,
  UsersIcon, WalletIcon, WebhookIcon,
} from '@pix-ui/icons';

const MAP = {
  'arrow-down-to-line': ArrowDownToLineIcon, 'arrow-left-right': ArrowLeftRightIcon, 'arrow-up-from-line': ArrowUpFromLineIcon, bell: BellIcon, book: BookIcon, 'book-open': BookOpenIcon, bot: BotIcon, building: BuildingIcon, calculator: CalculatorIcon,
  'calendar-check': CalendarCheckIcon, calendar: CalendarIcon, 'chart-column': ChartColumnIcon, 'chart-pie': ChartPieIcon, 'check-check': CheckCheckIcon, 'credit-card': CreditCardIcon, 'file-text': FileTextIcon, gauge: GaugeIcon, gift: GiftIcon,
  'hand-coins': HandCoinsIcon, handshake: HandshakeIcon, 'heart-handshake': HeartHandshakeIcon, heart: HeartIcon, house: HouseIcon, key: KeyIcon, landmark: LandmarkIcon, 'layout-list': LayoutListIcon, 'list-checks': ListChecksIcon, 'list-tree': ListTreeIcon,
  lock: LockIcon, logs: LogsIcon, 'map-pin': MapPinIcon, package: PackageIcon, percent: PercentIcon, 'piggy-bank': PiggyBankIcon, plug: PlugIcon, receipt: ReceiptIcon, 'receipt-text': ReceiptTextIcon, repeat: RepeatIcon, scale: ScaleIcon,
  settings: SettingsIcon, 'shield-check': ShieldCheckIcon, shield: ShieldIcon, 'sliders-horizontal': SlidersHorizontalIcon, smartphone: SmartphoneIcon, sparkles: SparklesIcon, 'square-pen': SquarePenIcon, store: StoreIcon, tag: TagIcon, tags: TagsIcon,
  'trending-up': TrendingUpIcon, truck: TruckIcon, 'user-round': UserRoundIcon, users: UsersIcon, wallet: WalletIcon, webhook: WebhookIcon,
};
export function Icon({ name, size = 18 }: { name?: string; size?: number }) {
  const I = MAP[name as keyof typeof MAP];
  return I ? <I size={size} /> : null;
}
