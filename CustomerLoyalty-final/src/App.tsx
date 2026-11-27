import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Award,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  Gift,
  History,
  MapPin,
  Minus,
  Plus,
  Utensils,
  Search,
  Send,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';

type ViewMode = 'client' | 'owner';

interface CatalogItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tag?: string;
  available: boolean;
}

interface LoyaltyTierReward {
  id: string;
  pointsRequired: number;
  title: string;
  benefitSummary: string;
  discountUsd: number;
  minOrderUsd: number;
}

interface LoyaltySettings {
  pointsPerDollar: number;
  frequentVisitsThreshold: number;
  rewardGoal: number;
  rewardTitle: string;
  rewardDiscount: number;
  minOrderForBaseReward: number;
  fastReturnDays: number;
  fastReturnBonusPoints: number;
}

interface PointTransaction {
  id: string;
  createdAt: string;
  label: string;
  pointsDelta: number;
  amountUsd: number;
  kind: 'purchase' | 'redeem' | 'manual' | 'reset';
}

interface AppointmentBooking {
  id: string;
  clientName: string;
  chef: string;
  date: string;
  timeSlot: string;
  servicesSummary: string;
  totalUsd: number;
  status: 'Pendiente de confirmación' | 'Confirmada' | 'Registrada en demo';
  earnedPoints?: number;
  redeemedPoints?: number;
  discountUsd?: number;
}

interface BrandConfig {
  brandName: string;
  taglineSmallItalic: string;
  eyebrowBadge: string;
  heroTitleTop: string;
  heroTitleAccent: string;
  heroCtaLabel: string;
  navCatalogLabel: string;
  catalogEyebrow: string;
  catalogHeading: string;
  catalogSubtitle: string;
  ownerBackToCatalogLabel: string;
  subtitle: string;
  locationBadge: string;
  accentColor: string;
  logoCandidates: string[];
  whatsappPhone: string;
  clientLabel: string;
  defaultCustomerName: string;
  pillarOne: string;
  pillarTwo: string;
  pillarThree: string;
  benefitOneTitle: string;
  benefitOneDesc: string;
  benefitTwoTitle: string;
  benefitTwoDesc: string;
  chefs: string[];
  timeSlots247: string[];
  categories: string[];
  loyalty: LoyaltySettings;
  items: CatalogItem[];
}

export interface RealtimeSyncAdapter {
  enabled: boolean;
  providerLabel: string;
  onSyncSnapshot?: (payload: {
    customerName?: string;
    items?: CatalogItem[];
    loyalty?: LoyaltySettings;
    customerPoints?: number;
    customerVisits?: number;
    totalSpend?: number;
    lastVisitTimestamp?: number | null;
    bookings?: AppointmentBooking[];
  }) => void;
}

const NELSMARI_CONFIG: BrandConfig = {
  brandName: 'NELSMARI BISTRO',
  taglineSmallItalic: 'Alta cocina · experiencia termal',
  eyebrowBadge: 'Bistró de autor · cocina de fusión',
  heroTitleTop: 'Una experiencia',
  heroTitleAccent: 'para saborear sin prisa.',
  heroCtaLabel: 'Descubrir el menú',
  navCatalogLabel: 'Menú de autor',
  catalogEyebrow: 'Cocina francesa · argentina · ecuatoriana',
  catalogHeading: 'Menús y experiencias NELSMARI',
  catalogSubtitle:
    'Experiencias gastronómicas bajo reserva, con cupos sujetos a disponibilidad. Descubre la propuesta del chef y consulta las opciones de piscina termal.',
  ownerBackToCatalogLabel: 'Volver a menús y experiencias',
  subtitle:
    'Alta cocina de autor, sabores de inspiración francesa y argentina, fusión ecuatoriana y coctelería.',
  locationBadge: 'Bistró de autor · Solo con reserva',
  accentColor: '#A88B5A',
  logoCandidates: ['/nelsmari.jpg'],
  whatsappPhone: '',
  clientLabel: 'Comensal',
  defaultCustomerName: 'Invitado NELSMARI',
  pillarOne: 'Menús de autor',
  pillarTwo: 'Reserva anticipada',
  pillarThree: 'Experiencia termal',
  benefitOneTitle: 'Menús por temporada',
  benefitOneDesc: 'El chef publica propuestas especiales y experiencias gastronómicas con cupos limitados.',
  benefitTwoTitle: 'Piscina de agua termal',
  benefitTwoDesc: 'Consulta si el acceso está incluido en tu menú o disponible con cover consumible.',
  chefs: ['Salón principal · NELSMARI', 'Terraza · NELSMARI', 'Experiencia termal · NELSMARI'],
  timeSlots247: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'],
  categories: ['Todos', 'Menú degustación', 'Platos de autor', 'Piscina termal', 'Coctelería'],
  loyalty: {
    pointsPerDollar: 1,
    frequentVisitsThreshold: 3,
    rewardGoal: 50,
    rewardTitle: 'Cortesía NELSMARI',
    rewardDiscount: 5,
    minOrderForBaseReward: 50,
    fastReturnDays: 30,
    fastReturnBonusPoints: 10,
  },
  items: [
    {
      id: 'm1',
      name: 'Menú degustación · Cinco tiempos',
      description: 'Tartar de salmón con Dijon, olivas y alcaparras; pulpo ahumado con portobelos, pomodoro y provoleta; bife de chorizo y ravioles en demi-glace; solomillo curado con tomates gratinados y rúcula en balsámico; tarta vasca. Incluye selección de vinos, frozen de maracuyá y sidra española.',
      price: 65,
      category: 'Menú degustación',
      tag: 'Experiencia del chef',
      available: true,
    },
    {
      id: 'm2',
      name: 'Menú de inspiración francesa',
      description: 'Propuesta de cocina francesa de autor. Consulta el menú vigente, maridaje y disponibilidad al solicitar tu reserva.',
      price: 48,
      category: 'Platos de autor',
      tag: 'Cocina francesa',
      available: true,
    },
    {
      id: 'm3',
      name: 'Menú de inspiración argentina',
      description: 'Platos seleccionados y sabores de inspiración argentina, con el sello del chef y guiños de cocina ecuatoriana.',
      price: 55,
      category: 'Platos de autor',
      tag: 'Cocina argentina',
      available: true,
    },
    {
      id: 'm4',
      name: 'Experiencia piscina termal',
      description: 'Acceso a la piscina de agua termal. Según la fecha y propuesta, puede estar incluido en un menú o funcionar con cover consumible. Confirmar condiciones antes de reservar.',
      price: 20,
      category: 'Piscina termal',
      tag: 'Bienestar y gastronomía',
      available: true,
    },
    {
      id: 'm5',
      name: 'Coctelería de autor',
      description: 'Selección de coctelería y bebidas para acompañar la experiencia. Carta y disponibilidad a confirmar.',
      price: 12,
      category: 'Coctelería',
      tag: 'Bar NELSMARI',
      available: true,
    },
  ],
};

const money = (value: number) =>
  value <= 0 ? 'Por confirmar' : new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);

const nowTimeLabel = () =>
  new Intl.DateTimeFormat('es-EC', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

function defaultBookingDate(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return tomorrow.toISOString().slice(0, 10);
}

function BrandLogoBadge({
  brandName,
  logoCandidates,
  accentColor,
  size = 76,
}: {
  brandName: string;
  logoCandidates: string[];
  accentColor: string;
  size?: number;
}) {
  const sources = useMemo(
    () => Array.from(new Set(logoCandidates.filter(Boolean))),
    [logoCandidates]
  );

  const [candidateIdx, setCandidateIdx] = useState<number>(0);

  useEffect(() => {
    setCandidateIdx(0);
  }, [sources]);

  const activeSrc = sources[candidateIdx];

  if (activeSrc) {
    return (
      <div
        className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_10px_28px_rgba(0,0,0,0.16)] ring-2"
        style={{
          width: size,
          height: size,
          borderColor: accentColor,
          boxShadow: `0 0 0 2px ${accentColor}66, 0 10px 28px rgba(0,0,0,0.28)`,
        }}
      >
        <img
          src={activeSrc}
          alt={brandName}
          onError={() => setCandidateIdx((prev) => prev + 1)}
          className="h-full w-full object-contain p-1"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-[#A88B5A] text-[#1E140E] shadow-[0_10px_28px_rgba(0,0,0,0.24)] ring-2 ring-[#F6C64A]/60"
      style={{ width: size, height: size }}
    >
      <Utensils size={Math.round(size * 0.42)} />
    </div>
  );
}

function AbbaMendBadge() {
  return (
    <img
      src="/logoAbbaMend.png"
      alt="AbbáMend"
      className="h-10 w-10 shrink-0 rounded-lg object-contain"
      onError={(event) => {
        event.currentTarget.style.display = 'none';
      }}
    />
  );
}

function SectionEyebrow({
  children,
  accentColor,
}: {
  children: ReactNode;
  accentColor: string;
}) {
  return (
    <div
      className="mb-2 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em]"
      style={{ color: accentColor }}
    >
      <span className="h-[2px] w-6 rounded-full bg-[#D49A20]" />
      {children}
    </div>
  );
}


type DemoPersistedState = {
  config: BrandConfig;
  customerName: string;
  customerPoints: number;
  customerVisits: number;
  totalSpend: number;
  lastVisitTimestamp: number | null;
  transactions: PointTransaction[];
  bookings: AppointmentBooking[];
  bookingEnabled: boolean;
};

const DEMO_STORAGE_KEY = 'nelsmari-bistro-demo-v2';

function loadDemoState(): Partial<DemoPersistedState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<DemoPersistedState>) : {};
  } catch {
    return {};
  }
}

export default function App({
  realtimeAdapter,
}: {
  realtimeAdapter?: RealtimeSyncAdapter;
}) {
  const [initialDemoState] = useState<Partial<DemoPersistedState>>(() => loadDemoState());
  const [config, setConfig] = useState<BrandConfig>(() => {
    const saved = initialDemoState.config;
    if (!saved) return NELSMARI_CONFIG;
    const savedLoyalty = saved.loyalty ?? NELSMARI_CONFIG.loyalty;
    const loyalty = {
      ...NELSMARI_CONFIG.loyalty,
      ...savedLoyalty,
      pointsPerDollar: Math.max(1, Number(savedLoyalty.pointsPerDollar) || 1),
      rewardGoal:
        Number(savedLoyalty.rewardGoal) >= 50 && Number(savedLoyalty.rewardGoal) <= 10000
          ? Number(savedLoyalty.rewardGoal)
          : NELSMARI_CONFIG.loyalty.rewardGoal,
      rewardDiscount:
        Number(savedLoyalty.rewardDiscount) > 0 && Number(savedLoyalty.rewardDiscount) <= 100
          ? Number(savedLoyalty.rewardDiscount)
          : NELSMARI_CONFIG.loyalty.rewardDiscount,
      minOrderForBaseReward:
        Number(savedLoyalty.minOrderForBaseReward) > 0 && Number(savedLoyalty.minOrderForBaseReward) <= 10000
          ? Number(savedLoyalty.minOrderForBaseReward)
          : NELSMARI_CONFIG.loyalty.minOrderForBaseReward,
    };
    const savedItems = Array.isArray(saved.items) ? saved.items : NELSMARI_CONFIG.items;
    const items = savedItems.map((item) => {
      const defaultItem = NELSMARI_CONFIG.items.find((entry) => entry.id === item.id);
      return {
        ...item,
        price:
          Number(item.price) > 0
            ? Number(item.price)
            : defaultItem?.price ?? (Number(item.price) || 0),
      };
    });
    return { ...NELSMARI_CONFIG, ...saved, loyalty, items };
  });

  const [mode, setMode] = useState<ViewMode>('client');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);

  const [customerName, setCustomerName] = useState<string>(
    initialDemoState.customerName ?? NELSMARI_CONFIG.defaultCustomerName
  );
  const [customerPoints, setCustomerPoints] = useState<number>(initialDemoState.customerPoints ?? 0);
  const [customerVisits, setCustomerVisits] = useState<number>(initialDemoState.customerVisits ?? 0);
  const [totalSpend, setTotalSpend] = useState<number>(initialDemoState.totalSpend ?? 0);
  const [lastVisitTimestamp, setLastVisitTimestamp] = useState<number | null>(
    initialDemoState.lastVisitTimestamp ?? null
  );
  const [transactions, setTransactions] = useState<PointTransaction[]>(initialDemoState.transactions ?? []);
  const [bookings, setBookings] = useState<AppointmentBooking[]>(initialDemoState.bookings ?? []);
  const [redeemReward, setRedeemReward] = useState(false);
  const [orderMessage, setOrderMessage] = useState('');

  const [bookingEnabled, setBookingEnabled] = useState<boolean>(initialDemoState.bookingEnabled ?? true);
  const [bookingDate, setBookingDate] = useState<string>(() => defaultBookingDate());
  const [bookingTime, setBookingTime] = useState<string>('17:00');
  const [bookingChef, setBookingChef] = useState<string>(NELSMARI_CONFIG.chefs[0]);

  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('10');
  const [newItemCategory, setNewItemCategory] = useState<string>('Platos de autor');
  const [newItemTag, setNewItemTag] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');

  const activeAccent = config.accentColor;
  const accentBtnText = '#1E140E';

  useEffect(() => {
    try {
      const snapshot: DemoPersistedState = {
        config, customerName, customerPoints, customerVisits, totalSpend,
        lastVisitTimestamp, transactions, bookings, bookingEnabled,
      };
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // La demo sigue funcionando durante esta sesión aunque el navegador bloquee el almacenamiento.
    }
  }, [config, customerName, customerPoints, customerVisits, totalSpend, lastVisitTimestamp, transactions, bookings, bookingEnabled]);

  useEffect(() => {
    if (!realtimeAdapter?.enabled || !realtimeAdapter.onSyncSnapshot) return;

    realtimeAdapter.onSyncSnapshot({
      customerName,
      items: config.items,
      loyalty: config.loyalty,
      customerPoints,
      customerVisits,
      totalSpend,
      lastVisitTimestamp,
      bookings,
    });
  }, [
    realtimeAdapter,
    customerName,
    config.items,
    config.loyalty,
    customerPoints,
    customerVisits,
    totalSpend,
    lastVisitTimestamp,
    bookings,
  ]);

  const bookedSlotsForSelection = useMemo(() => {
    return new Set(
      bookings
        .filter((bk) => bk.date === bookingDate && bk.chef === bookingChef)
        .map((bk) => bk.timeSlot)
    );
  }, [bookings, bookingDate, bookingChef]);

  const freeSlotsForSelection = useMemo(() => {
    return config.timeSlots247.filter((slot) => !bookedSlotsForSelection.has(slot));
  }, [config.timeSlots247, bookedSlotsForSelection]);

  const freeSlotsCount = freeSlotsForSelection.length;
  const isSelectedSlotFree = !bookedSlotsForSelection.has(bookingTime);

  const selectNextFreeSlot = () => {
    if (freeSlotsForSelection.length > 0) {
      setBookingTime(freeSlotsForSelection[0]);
      setOrderMessage('');
    }
  };

  const handleBookSlotOnly = () => {
    const activeClient = customerName.trim() || config.defaultCustomerName;
    if (!bookingEnabled) {
      setOrderMessage('Activa la agenda 24/7 para reservar un horario.');
      return;
    }
    if (!isSelectedSlotFree) {
      setOrderMessage(
        `El hueco ${bookingTime} con ${bookingChef} el ${bookingDate} ya está ocupado. Selecciona un hueco libre.`
      );
      return;
    }

    const confirmedAt = Date.now();
    const defaultService =
      cartItems.length > 0
        ? cartItems.map(({ item, quantity }) => `${quantity}x ${item.name}`).join(', ')
        : 'Solicitud de reserva NELSMARI';

    setBookings((prev) => [
      {
        id: `bk-${confirmedAt}`,
        clientName: activeClient,
        chef: bookingChef,
        date: bookingDate,
        timeSlot: bookingTime,
        servicesSummary: defaultService,
        totalUsd: subtotal,
        status: 'Registrada en demo',
      },
      ...prev,
    ]);

    setOrderMessage(
      `Solicitud de reserva registrada en esta sesión: ${bookingTime}, ${bookingDate}, ${bookingChef}.`
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((bk) => bk.id !== bookingId));
  };

  const updateLoyalty = (patch: Partial<LoyaltySettings>) => {
    setConfig((current) => ({
      ...current,
      loyalty: {
        ...current.loyalty,
        ...patch,
      },
    }));
  };

  const updateItem = (itemId: string, updates: Partial<CatalogItem>) => {
    setConfig((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === itemId ? { ...item, ...updates } : item)),
    }));

    if (updates.available === false) {
      setCart((prev) => {
        if (!prev[itemId]) return prev;
        const next = { ...prev };
        delete next[itemId];
        return next;
      });
    }
  };

  const handleAddCatalogItem = () => {
    const cleanName = newItemName.trim();
    const parsedPrice = Math.max(0, Number(newItemPrice) || 0);
    if (!cleanName) return;

    const newItem: CatalogItem = {
      id: `ln-item-${Date.now()}`,
      name: cleanName,
      description:
        newItemDesc.trim() ||
        'Experiencia gastronómica seleccionada de NELSMARI Bistro.',
      price: parsedPrice,
      category: newItemCategory,
      tag: newItemTag.trim() || undefined,
      available: true,
    };

    setConfig((current) => ({
      ...current,
      items: [...current.items, newItem],
    }));

    setNewItemName('');
    setNewItemPrice('10');
    setNewItemTag('');
    setNewItemDesc('');
  };

  const handleDeleteCatalogItem = (itemId: string) => {
    setConfig((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== itemId),
    }));
    setCart((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const visibleItems = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase('es');
    return config.items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Todos' || item.category === selectedCategory;
      const matchesSearch =
        !normalizedSearch ||
        `${item.name} ${item.description} ${item.category}`
          .toLocaleLowerCase('es')
          .includes(normalizedSearch);
      return matchesCategory && matchesSearch;
    });
  }, [config.items, searchTerm, selectedCategory]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, quantity]) => {
          const item = config.items.find((entry) => entry.id === id);
          return item && quantity > 0 && item.available ? { item, quantity } : null;
        })
        .filter((entry): entry is { item: CatalogItem; quantity: number } => entry !== null),
    [cart, config.items]
  );

  const itemCount = cartItems.reduce((total, entry) => total + entry.quantity, 0);
  const subtotal = cartItems.reduce(
    (total, entry) => total + entry.item.price * entry.quantity,
    0
  );

  const elapsedDaysSinceLastVisit = useMemo(() => {
    if (!lastVisitTimestamp) return null;
    const diffMs = Math.max(0, Date.now() - lastVisitTimestamp);
    return diffMs / (1000 * 60 * 60 * 24);
  }, [lastVisitTimestamp]);

  const qualifiesFastReturn = useMemo(() => {
    if (itemCount <= 0 || subtotal <= 0 || customerVisits < 1) return false;
    if (elapsedDaysSinceLastVisit === null) return true;
    return elapsedDaysSinceLastVisit <= Math.max(1, config.loyalty.fastReturnDays);
  }, [
    itemCount,
    subtotal,
    customerVisits,
    elapsedDaysSinceLastVisit,
    config.loyalty.fastReturnDays,
  ]);

  const fastReturnBonus = qualifiesFastReturn
    ? Math.max(0, config.loyalty.fastReturnBonusPoints)
    : 0;

  const baseEarnedPoints = subtotal > 0 ? Math.floor(subtotal * Math.max(1, config.loyalty.pointsPerDollar)) : 0;
  const earnedPoints = baseEarnedPoints + fastReturnBonus;
  const previewPoints = customerPoints + earnedPoints;
  const projectedVisits = customerVisits + (itemCount > 0 ? 1 : 0);

  const rewardLadder = useMemo<LoyaltyTierReward[]>(() => {
    const baseGoal = Math.max(50, config.loyalty.rewardGoal);
    const baseDiscount = Math.max(0, config.loyalty.rewardDiscount);
    const baseMinOrder = Math.max(10, config.loyalty.minOrderForBaseReward);

    return [
      {
        id: 'tier-1',
        pointsRequired: baseGoal,
        title: config.loyalty.rewardTitle,
        benefitSummary: `-${money(baseDiscount)} en consumos desde ${money(baseMinOrder)}.`,
        discountUsd: baseDiscount,
        minOrderUsd: baseMinOrder,
      },
      {
        id: 'tier-2',
        pointsRequired: baseGoal * 2,
        title: 'Experiencia Preferente NELSMARI',
        benefitSummary: `-${money(baseDiscount * 2)} en consumos desde ${money(baseMinOrder * 2)}.`,
        discountUsd: Number((baseDiscount * 2).toFixed(2)),
        minOrderUsd: Number((baseMinOrder * 2).toFixed(2)),
      },
      {
        id: 'tier-3',
        pointsRequired: baseGoal * 4,
        title: 'Experiencia Signature NELSMARI',
        benefitSummary: `-${money(baseDiscount * 3)} en consumos desde ${money(baseMinOrder * 3)}.`,
        discountUsd: Number((baseDiscount * 3).toFixed(2)),
        minOrderUsd: Number((baseMinOrder * 3).toFixed(2)),
      },
    ];
  }, [config.loyalty]);

  const unlockedTier = useMemo(
    () => [...rewardLadder].sort((a, b) => b.pointsRequired - a.pointsRequired).find((tier) => previewPoints >= tier.pointsRequired) || null,
    [rewardLadder, previewPoints]
  );

  const nextTargetTier = useMemo(() => {
    const ascending = [...rewardLadder].sort((a, b) => a.pointsRequired - b.pointsRequired);
    return (
      ascending.find((tier) => previewPoints < tier.pointsRequired) ||
      ascending[ascending.length - 1]
    );
  }, [rewardLadder, previewPoints]);

  const activeRewardGoal = unlockedTier
    ? unlockedTier.pointsRequired
    : nextTargetTier.pointsRequired;
  const activeRewardDiscount = unlockedTier
    ? unlockedTier.discountUsd
    : nextTargetTier.discountUsd;
  const activeRewardMinOrder = unlockedTier
    ? unlockedTier.minOrderUsd
    : nextTargetTier.minOrderUsd;
  const activeRewardTitle = unlockedTier
    ? unlockedTier.title
    : nextTargetTier.title;

  const meetsMinOrderForRedeem = subtotal >= activeRewardMinOrder;
  const canRedeemReward = subtotal > 0 && unlockedTier !== null && meetsMinOrderForRedeem;
  const isRedeemActive = canRedeemReward && redeemReward;

  useEffect(() => {
    if (!canRedeemReward && redeemReward) {
      setRedeemReward(false);
    }
  }, [canRedeemReward, redeemReward]);

  const progressWidth = Math.min(100, (previewPoints / Math.max(1, activeRewardGoal)) * 100);

  const maxSafeDiscountByMargin = Number((subtotal * 0.10).toFixed(2));
  const potentialDiscountAmount =
    subtotal > 0
      ? Math.min(subtotal, activeRewardDiscount, maxSafeDiscountByMargin)
      : activeRewardDiscount;
  const discountAmount = isRedeemActive ? potentialDiscountAmount : 0;
  const totalToPay = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
  const pointsAfterOrder = isRedeemActive
    ? Math.max(0, previewPoints - activeRewardGoal)
    : previewPoints;

  const isFrequentCustomer =
    customerVisits >= Math.max(1, config.loyalty.frequentVisitsThreshold) ||
    customerPoints >= Math.max(20, config.loyalty.rewardGoal);


  const changeQuantity = (itemId: string, change: number) => {
    const target = config.items.find((entry) => entry.id === itemId);
    if (change > 0 && target && !target.available) return;

    setOrderMessage('');
    setCart((prev) => {
      const nextQuantity = (prev[itemId] ?? 0) + change;
      const next = { ...prev };
      if (nextQuantity <= 0) delete next[itemId];
      else next[itemId] = nextQuantity;
      return next;
    });
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    if (bookingEnabled && !isSelectedSlotFree) {
      setOrderMessage(
        `El horario ${bookingTime} con ${bookingChef} el ${bookingDate} ya está ocupado. Elige un hueco libre.`
      );
      return;
    }

    const didRedeem = isRedeemActive;
    const redeemedPoints = didRedeem ? Math.min(previewPoints, activeRewardGoal) : 0;
    const confirmedAt = Date.now();
    const activeClient = customerName.trim() || config.defaultCustomerName;
    const servicesSummary = cartItems
      .map(({ item, quantity }) => `${quantity}x ${item.name}`)
      .join(', ');

    if (bookingEnabled) {
      setBookings((prev) => [
        {
          id: `bk-${confirmedAt}`,
          clientName: activeClient,
          chef: bookingChef,
          date: bookingDate,
          timeSlot: bookingTime,
          servicesSummary,
          totalUsd: totalToPay,
          status: 'Pendiente de confirmación',
          earnedPoints,
          redeemedPoints,
          discountUsd: discountAmount,
        },
        ...prev,
      ]);
      setOrderMessage(
        `Solicitud enviada. NELSMARI debe confirmar la disponibilidad. Tu reserva todavía no está confirmada y los puntos se acreditarán cuando el dueño la confirme.`
      );
    } else {
      const updatedPoints = Math.max(0, previewPoints - redeemedPoints);
      const newEntries: PointTransaction[] = [
        {
          id: `tx-${confirmedAt}`,
          createdAt: nowTimeLabel(),
          label: `Orden · ${activeClient} · ${money(totalToPay)}`,
          pointsDelta: earnedPoints - redeemedPoints,
          amountUsd: totalToPay,
          kind: 'purchase',
        },
      ];
      setCustomerPoints(updatedPoints);
      setCustomerVisits((prev) => prev + 1);
      setLastVisitTimestamp(confirmedAt);
      setTotalSpend((prev) => Number((prev + totalToPay).toFixed(2)));
      setTransactions((prev) => [...newEntries, ...prev]);
      setOrderMessage(`Solicitud registrada en esta demo. Saldo estimado: ${updatedPoints} pts.`);
    }

    setRedeemReward(false);
    setCart({});
    setCartOpen(false);
  };

  const handleConfirmBooking = (bookingId: string) => {
    const booking = bookings.find((entry) => entry.id === bookingId);
    if (!booking || booking.status === 'Confirmada') return;

    const confirmedAt = Date.now();
    const earned = Math.max(0, booking.earnedPoints ?? Math.floor(booking.totalUsd));
    const redeemed = Math.max(0, booking.redeemedPoints ?? 0);
    const netPoints = Math.max(0, earned - redeemed);

    setBookings((prev) =>
      prev.map((entry) =>
        entry.id === bookingId ? { ...entry, status: 'Confirmada' } : entry
      )
    );
    setCustomerPoints((prev) => Math.max(0, prev + netPoints));
    setCustomerVisits((prev) => prev + 1);
    setLastVisitTimestamp(confirmedAt);
    setTotalSpend((prev) => Number((prev + booking.totalUsd).toFixed(2)));
    setTransactions((prev) => [
      {
        id: `tx-confirm-${confirmedAt}`,
        createdAt: nowTimeLabel(),
        label: `Reserva confirmada · ${booking.clientName} · ${money(booking.totalUsd)}`,
        pointsDelta: netPoints,
        amountUsd: booking.totalUsd,
        kind: 'purchase',
      },
      ...(redeemed > 0
        ? [{
            id: `tx-redeem-${confirmedAt}`,
            createdAt: nowTimeLabel(),
            label: `Canje aplicado al confirmar reserva`,
            pointsDelta: -redeemed,
            amountUsd: -(booking.discountUsd ?? 0),
            kind: 'redeem' as const,
          }]
        : []),
      ...prev,
    ]);
    setOrderMessage(`Reserva de ${booking.clientName} confirmada. El cliente ya puede continuar por WhatsApp con el pago.`);
  };

  const handleManualPointsAdjust = (delta: number) => {
    const activeClient = customerName.trim() || config.defaultCustomerName;
    setCustomerPoints((prev) => {
      const next = Math.max(0, prev + delta);
      const appliedDelta = next - prev;
      if (appliedDelta !== 0) {
        setTransactions((txs) => [
          {
            id: `tx-man-${Date.now()}`,
            createdAt: nowTimeLabel(),
            label: `${activeClient}: ${
              appliedDelta > 0 ? 'Ajuste manual (+beneficios)' : 'Descuento manual (-beneficios)'
            }`,
            pointsDelta: appliedDelta,
            amountUsd: 0,
            kind: 'manual',
          },
          ...txs,
        ]);
      }
      return next;
    });
  };

  const resetPointsFromZero = () => {
    setCustomerPoints(0);
    setCustomerVisits(0);
    setTotalSpend(0);
    setLastVisitTimestamp(null);
    setTransactions([]);
    setBookings([]);
    setRedeemReward(false);
    setCart({});
    setCartOpen(false);
    setOrderMessage('Sistema de beneficios, experiencias, citas y consumo reiniciado a 0.');
    setSelectedCategory('Todos');
    setSearchTerm('');
  };

  const renderCategoryIcon = (category: string) => {
    const lower = category.toLowerCase();
    if (lower.includes('trat') || lower.includes('prod')) return <Sparkles size={20} />;
    return <Utensils size={20} />;
  };

  const ascendingLadder = [...rewardLadder].sort(
    (a, b) => a.pointsRequired - b.pointsRequired
  );

  const activeClientLabel = customerName.trim() || config.defaultCustomerName;

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-[#F5F2EA] pb-28 text-[#242820] selection:bg-[#D7C49D] selection:text-[#242820]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(247,245,239,0.94), rgba(247,245,239,0.96)), url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=80')",
        backgroundAttachment: 'fixed',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <style>{`
        @keyframes emberFloat {
          0%, 100% { transform: translateY(0) scale(1); opacity: .55; }
          50% { transform: translateY(-7px) scale(1.04); opacity: .9; }
        }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(9px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ember-dot { animation: emberFloat 3.4s ease-in-out infinite; }
        .card-in { animation: cardIn .35s ease-out both; }
        .nelsmari-hero-texture {
          background-image:
            linear-gradient(100deg, rgba(18,27,21,.92) 0%, rgba(28,38,29,.78) 48%, rgba(28,34,27,.34) 100%),
            url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=85');
          background-size: cover;
          background-position: center 54%;
        }
        .nelsmari-menu-texture {
          background-image:
            linear-gradient(105deg, rgba(246,243,234,.97) 0%, rgba(239,235,222,.93) 58%, rgba(223,218,199,.84) 100%),
            url('https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=1500&q=80');
          background-size: cover;
          background-position: center;
        }
        .nelsmari-wordmark {
          font-family: Georgia, 'Times New Roman', serif;
          letter-spacing: .13em;
        }
        .hide-scrollbar { scrollbar-width: none; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        button, input, select { -webkit-tap-highlight-color: transparent; }
      `}</style>

      <header className="sticky top-0 z-40 border-b border-[#D8D0BC] bg-[#F5F2EA]/95 text-[#263329] shadow-[0_8px_28px_rgba(48,48,34,0.09)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogoBadge
              brandName={config.brandName}
              logoCandidates={config.logoCandidates}
              accentColor={activeAccent}
              size={45}
            />
            <div className="min-w-0">
              <p className="nelsmari-wordmark truncate text-sm font-black text-[#263329] sm:text-base">
                {config.brandName}
              </p>
              <p className="truncate text-[10px] italic text-[#8A7046] sm:text-xs">
                {config.taglineSmallItalic}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#9A865B]/35 bg-[#E8E1D0] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#59634C] sm:inline-flex">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: '#B6A276',
                  boxShadow: `0 0 8px ${activeAccent}`,
                }}
              />
              {freeSlotsCount} huecos libres
            </span>

            <div className="flex rounded-xl border border-[#D8D0BC] bg-white/75 p-1">
              <button
                type="button"
                onClick={() => setMode('client')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-bold transition sm:px-3 ${
                  mode === 'client'
                    ? 'shadow-lg'
                    : 'text-[#65705E] hover:bg-[#E8E3D7] hover:text-[#263329]'
                }`}
                style={
                  mode === 'client'
                    ? {
                        backgroundColor: activeAccent,
                        color: accentBtnText,
                        boxShadow: `0 10px 24px -6px ${activeAccent}66`,
                      }
                    : undefined
                }
              >
                <Smartphone size={14} />
                <span>{config.navCatalogLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('owner')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-bold transition sm:px-3 ${
                  mode === 'owner'
                    ? 'bg-[#59664D] text-[#F8F5EC] shadow-lg shadow-[#59664D]/20'
                    : 'text-[#65705E] hover:bg-[#E8E3D7] hover:text-[#263329]'
                }`}
              >
                <SlidersHorizontal size={14} />
                <span className="hidden sm:inline">Administrar</span>
                <span className="sm:hidden">Gestión</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {mode === 'client' ? (
        <main className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pt-8 lg:px-8">
          <section className="nelsmari-hero-texture card-in relative isolate overflow-hidden rounded-[2rem] border border-[#A99770]/40 bg-[#20291F] shadow-[0_26px_70px_rgba(37,43,32,0.22)]">
            <div
              className="absolute inset-0 -z-10"
              style={{
                background: `radial-gradient(ellipse at 82% 18%, ${activeAccent}55, transparent 42%), linear-gradient(90deg, rgba(19,29,22,.12), rgba(19,29,22,.02))`,
              }}
            />
            <div
              className="ember-dot absolute right-[22%] top-8 -z-10 h-2 w-2 rounded-full blur-[1px]"
              style={{ backgroundColor: '#D7C49D' }}
            />
            <div
              className="ember-dot absolute right-[12%] top-24 -z-10 h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: activeAccent }}
            />
            <div className="ember-dot absolute bottom-8 right-[48%] -z-10 h-2 w-2 rounded-full bg-[#D7C49D]" />

            <div className="grid items-center gap-5 p-5 sm:grid-cols-[1fr_auto] sm:gap-8 sm:p-8 lg:p-10">
              <div className="order-2 sm:order-1">
                <div
                  className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em]"
                  style={{
                    borderColor: `${activeAccent}55`,
                    backgroundColor: `${activeAccent}22`,
                    color: '#E8D7A9',
                  }}
                >
                  <Sparkles size={13} /> {config.eyebrowBadge}
                </div>
                <h1 className="max-w-2xl text-3xl font-black leading-[1.04] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                  {config.heroTitleTop}
                  <span className="mt-1 block text-[#F0BD48]">{config.heroTitleAccent}</span>
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-[#E9D9C8] sm:text-base">
                  {config.subtitle}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#carta"
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold shadow-[0_10px_24px_rgba(0,0,0,0.28)] transition hover:-translate-y-0.5"
                    style={{
                      backgroundColor: activeAccent,
                      color: accentBtnText,
                    }}
                  >
                    {config.heroCtaLabel} <ChevronRight size={16} />
                  </a>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D7C6B5]">
                    <MapPin size={13} className="text-[#E8B94B]" />
                    {config.locationBadge}
                  </span>
                </div>
              </div>

              <div className="order-1 flex items-center justify-center sm:order-2 sm:pr-4">
                <div className="relative">
                  <div
                    className="absolute inset-[-14px] rounded-full blur-2xl"
                    style={{ backgroundColor: `${activeAccent}38` }}
                  />
                  <div className="absolute inset-[-7px] rounded-full border border-[#F2C65B]/30" />
                  <BrandLogoBadge
                    brandName={config.brandName}
                    logoCandidates={config.logoCandidates}
                    accentColor={activeAccent}
                    size={174}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-[#D7C49D]/25 bg-[#17231B]/65 px-4 py-3 text-center backdrop-blur-sm sm:px-8">
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[#F0E9D8] sm:text-xs">
                <Sparkles size={13} className="text-[#F2BD43]" /> {config.pillarOne}
              </div>
              <div className="flex items-center justify-center gap-1.5 border-x border-white/10 text-[10px] font-semibold text-[#F0E9D8] sm:text-xs">
                <CalendarClock size={13} className="text-[#F2BD43]" /> {config.pillarTwo}
              </div>
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[#F0E9D8] sm:text-xs">
                <Crown size={13} className="text-[#F2BD43]" /> {config.pillarThree}
              </div>
            </div>
          </section>

          <section className="mt-7 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="nelsmari-menu-texture relative overflow-hidden rounded-[1.75rem] border border-[#C9BEA5] bg-[#F2EEE3] p-5 text-[#263329] shadow-[0_18px_40px_rgba(49,48,34,0.12)] sm:p-6">
              <div
                className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full blur-3xl"
                style={{ backgroundColor: `${activeAccent}38` }}
              />
              <div className="relative">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#9A865B]/35 bg-[#E7E0CF] text-[#687455]">
                      <Award size={23} />
                    </div>
                    <div>
                      <SectionEyebrow accentColor="#687455">
                        NELSMARI · Experiencia gastronómica
                      </SectionEyebrow>
                      <h2 className="text-lg font-black tracking-tight text-[#263329] sm:text-xl">
                        Una mesa reservada para disfrutar
                      </h2>
                      <p className="mt-1 text-xs text-[#626957]">
                        Tu solicitud de reserva nos permite preparar{' '}
                        <strong className="text-[#8A7046]">
                          tu experiencia
                        </strong>{' '}
                        ·{' '}
                        <strong className="text-[#657B57]">
                          menú de autor
                        </strong>{' '}
                        y disponibilidad{' '}
                        <strong className="text-[#8A7046]">
                          confirmadas por el equipo
                        </strong>
                        .
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${
                      isFrequentCustomer
                        ? 'bg-[#E0AE3E] text-[#24170F]'
                        : 'border border-[#9C927C]/40 bg-white/65 text-[#58624F]'
                    }`}
                  >
                    {isFrequentCustomer ? 'Comensal recurrente' : 'Nuevo comensal'} · {projectedVisits}{' '}
                    {projectedVisits === 1 ? 'experiencia' : 'experiencias'}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#727665]">
                      {config.clientLabel}: {activeClientLabel} · Perfil de cliente ·
                      Experiencia actual: {cartItems.length} selección(es)
                    </p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-4xl font-black tracking-tight text-[#263329] sm:text-5xl">
                        {previewPoints}
                      </span>
                      <span className="text-sm font-bold text-[#687455]">
                        puntos proyectados
                      </span>
                      <span className="rounded-full border border-[#D8D0BC] bg-white/80 px-2 py-1 text-[10px] font-bold text-[#515C49]">
                        Saldo actual: {customerPoints} pts
                      </span>
                      {earnedPoints > 0 && (
                        <span className="rounded-full bg-[#E4F0E4] px-2 py-1 text-[10px] font-bold text-[#245B35]">
                          +{earnedPoints} en esta selección
                          {fastReturnBonus > 0
                            ? ` (+${fastReturnBonus} regreso ≤ ${config.loyalty.fastReturnDays}d)`
                            : ''}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#687455]">
                      Meta activa
                    </p>
                    <p className="mt-1 text-xl font-black text-[#8A7046]">{activeRewardGoal} pts</p>
                  </div>
                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10 p-[2px]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${progressWidth}%`,
                      background: `linear-gradient(90deg, ${activeAccent} 0%, #E77C2D 55%, #F6D15D 100%)`,
                    }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#59634C]">
                  <span>
                    {itemCount === 0
                      ? 'Agrega un menú o experiencia para calcular los puntos de esta compra.'
                      : unlockedTier
                        ? `Meta alcanzada: ${activeRewardTitle}`
                        : `Te faltan ${Math.max(0, activeRewardGoal - previewPoints).toLocaleString('es-EC')} pts · consumo estimado: ${money(Math.ceil(Math.max(0, activeRewardGoal - previewPoints) / Math.max(1, config.loyalty.pointsPerDollar)))}`}
                  </span>
                  <span>{Math.round(progressWidth)}% completado</span>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {ascendingLadder.map((step) => {
                    const achieved = previewPoints >= step.pointsRequired;
                    return (
                      <div
                        key={step.id}
                        className={`rounded-xl border px-3 py-2 text-[10px] ${
                          achieved
                            ? 'border-emerald-300 bg-[#E4F0E4] text-[#245B35]'
                            : 'border-[#D8D0BC] bg-white/75 text-[#59634C]'
                        }`}
                      >
                        <p className="font-black">
                          {achieved ? '✓ ' : ''}
                          {step.pointsRequired} pts · -{money(step.discountUsd)}
                        </p>
                        <p className="mt-0.5 truncate opacity-90">{step.benefitSummary}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8C79D] bg-[#FFF8E8] p-3">
                  <div className="flex items-center gap-2.5">
                    <Gift size={17} className="shrink-0 text-[#8A7046]" />
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#78613A]">
                        Beneficio disponible (-{activeRewardGoal.toLocaleString('es-EC')} pts → -{money(activeRewardDiscount)} · mín.{' '}
                        {money(activeRewardMinOrder)})
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[#263329]">
                        {activeRewardTitle}
                      </p>
                      <p className="mt-1 text-[10px] font-medium text-[#59634C]">
                        {itemCount === 0
                          ? 'Selecciona un menú o experiencia para activar el cálculo de fidelización.'
                          : subtotal <= 0
                            ? 'El negocio debe configurar el precio de este menú para calcular puntos y canjes.'
                          : !unlockedTier
                            ? `Llevas ${previewPoints}/${activeRewardGoal} pts proyectados para canjear.`
                            : !meetsMinOrderForRedeem
                              ? `Agrega ${money(Number((activeRewardMinOrder - subtotal).toFixed(2)))} más para cumplir el mínimo de ${money(activeRewardMinOrder)}.`
                              : isRedeemActive
                                ? `Descuento aplicado: -${money(discountAmount)}. Saldo tras confirmar: ${pointsAfterOrder} pts.`
                                : `Listo para aplicar: descuenta ${money(potentialDiscountAmount)} y deja tu saldo en ${Math.max(0, previewPoints - activeRewardGoal)} pts.`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canRedeemReward}
                    onClick={() => setRedeemReward((current) => !current)}
                    className={`rounded-xl px-4 py-2.5 text-[10px] font-extrabold transition ${
                      isRedeemActive
                        ? 'bg-emerald-600 text-white shadow-lg hover:-translate-y-0.5 hover:bg-emerald-500'
                        : canRedeemReward
                          ? 'bg-emerald-500 text-white shadow-lg hover:-translate-y-0.5 hover:bg-emerald-400'
                          : 'cursor-not-allowed bg-white/10 text-white/35'
                    }`}
                  >
                    {isRedeemActive ? 'Beneficio aplicado' : 'Consultar beneficio'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-[1.75rem] border border-[#EADCCB] bg-white/90 p-4 shadow-sm sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2A1D16]">
                    <CalendarClock size={14} style={{ color: activeAccent }} /> Agenda rápida 24/7
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    {freeSlotsCount} libres
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#7D6A5C]">
                  Revisa horarios de la bistró por espacio y toma un hueco disponible.
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  <select
                    value={bookingChef}
                    onChange={(e) => setBookingChef(e.target.value)}
                    aria-label="Seleccionar espacio"
                    className="w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-2 text-xs font-bold text-[#2A1D16] outline-none focus:border-[#A88B5A]"
                  >
                    {config.chefs.map((chef) => (
                      <option key={chef} value={chef}>
                        {chef}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    aria-label="Seleccionar fecha"
                    className="w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-2 text-xs font-semibold text-[#2A1D16] outline-none focus:border-[#A88B5A]"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {config.timeSlots247.map((slot) => {
                    const busy = bookedSlotsForSelection.has(slot);
                    const selected = bookingTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={busy}
                        onClick={() => setBookingTime(slot)}
                        className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition ${
                          busy
                            ? 'cursor-not-allowed bg-rose-100/80 text-rose-400 line-through'
                            : selected
                              ? 'text-[#1E140E] shadow-sm'
                              : 'border border-emerald-200 bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100'
                        }`}
                        style={
                          !busy && selected ? { backgroundColor: activeAccent } : undefined
                        }
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EFE5D8] pt-3">
                {!isSelectedSlotFree && freeSlotsForSelection.length > 0 && (
                  <button
                    type="button"
                    onClick={selectNextFreeSlot}
                    className="rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-2 text-[10px] font-extrabold text-[#2A1D16] hover:bg-[#F5EFE6]"
                  >
                    Tomar {freeSlotsForSelection[0]}
                  </button>
                )}
                <button
                  type="button"
                  disabled={!bookingEnabled || !isSelectedSlotFree}
                  onClick={handleBookSlotOnly}
                  className="flex-1 rounded-xl px-3.5 py-2 text-[10px] font-extrabold shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ backgroundColor: activeAccent, color: accentBtnText }}
                >
                  {bookingEnabled
                    ? isSelectedSlotFree
                      ? `Apartar hueco ${bookingTime}`
                      : 'Horario no disponible'
                    : 'Reservas pausadas'}
                </button>
              </div>
            </div>
          </section>

          <section id="carta" className="scroll-mt-28 pt-9">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionEyebrow accentColor={activeAccent}>
                  {config.catalogEyebrow}
                </SectionEyebrow>
                <h2 className="text-3xl font-black tracking-[-0.04em] text-[#242820] sm:text-4xl">
                  {config.catalogHeading}
                </h2>
                <p className="mt-1 text-xs text-[#8B796C] sm:text-sm">
                  {config.catalogSubtitle}
                </p>
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9B8778]"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Buscar menú o experiencia..."
                  className="w-full rounded-xl border border-[#E5D8C9] bg-white py-3 pl-11 pr-4 text-xs font-medium text-[#35251D] outline-none transition placeholder:text-[#AD9B8E] focus:border-[#D49A20] focus:ring-4 focus:ring-[#D49A20]/10"
                />
              </div>
            </div>

            <div className="hide-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
              {config.categories.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    type="button"
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 rounded-full border px-4 py-2.5 text-[11px] font-extrabold transition ${
                      isSelected
                        ? 'shadow-lg'
                        : 'border-[#E7D9C9] bg-white/80 text-[#745F50] hover:border-[#D49A20] hover:text-[#38251C]'
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: activeAccent,
                            borderColor: activeAccent,
                            color: accentBtnText,
                            boxShadow: `0 10px 24px -8px ${activeAccent}66`,
                          }
                        : undefined
                    }
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleItems.map((item, index) => {
                const quantity = cart[item.id] ?? 0;
                const points = item.price > 0 ? Math.floor(item.price * Math.max(1, config.loyalty.pointsPerDollar)) : 0;
                return (
                  <article
                    key={item.id}
                    className={`card-in group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[1.5rem] border bg-white p-4 shadow-[0_5px_22px_rgba(62,38,22,0.055)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(62,38,22,0.11)] ${
                      item.available ? 'border-[#EADFD1]' : 'border-[#E6DCD1] opacity-65'
                    }`}
                    style={{ animationDelay: `${index * 45}ms` }}
                  >
                    <div
                      className="absolute -right-9 -top-10 h-28 w-28 rounded-full transition duration-500 group-hover:scale-125"
                      style={{ backgroundColor: `${activeAccent}14` }}
                    />
                    <div className="relative flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#302019] to-[#17110E] text-[#F6C95E] shadow-md shadow-[#25150F]/15">
                        {renderCategoryIcon(item.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.tag && (
                            <span className="rounded-full bg-[#FFF0D2] px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#986117]">
                              {item.tag}
                            </span>
                          )}
                          {!item.available && (
                            <span className="rounded-full bg-[#FCE7E5] px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#B4232A]">
                              Agotado
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-sm font-black leading-5 text-[#2A1D16]">
                          {item.name}
                        </h3>
                      </div>
                    </div>
                    <div className="relative mt-3">
                      <p className="min-h-[36px] text-[11px] leading-[1.55] text-[#867468]">
                        {item.description}
                      </p>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xl font-black tracking-tight text-[#242820]">
                            {money(item.price)}
                          </p>
                          <p className="mt-0.5 text-[9px] font-bold text-[#B17A24]">
                            +{points} {points === 1 ? 'beneficio' : 'beneficios'} estimados
                          </p>
                        </div>
                        {item.available &&
                          (quantity > 0 ? (
                            <div className="flex items-center gap-2 rounded-xl border border-[#E9DCCB] bg-[#FAF5EC] p-1">
                              <button
                                type="button"
                                onClick={() => changeQuantity(item.id, -1)}
                                aria-label={`Quitar una unidad de ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5A4132] transition hover:bg-white hover:text-[#242820]"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-4 text-center text-xs font-black text-[#291C16]">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => changeQuantity(item.id, 1)}
                                aria-label={`Agregar una unidad de ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg transition"
                                style={{ backgroundColor: activeAccent, color: accentBtnText }}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => changeQuantity(item.id, 1)}
                              className="inline-flex items-center gap-2 rounded-xl bg-[#251914] px-4 py-3 text-[10px] font-extrabold text-white shadow-md transition hover:-translate-y-0.5"
                            >
                              <Plus size={14} /> Agregar
                            </button>
                          ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {visibleItems.length === 0 && (
              <div className="mt-4 rounded-2xl border border-dashed border-[#DCCDBB] bg-white/60 px-5 py-12 text-center">
                <Search className="mx-auto text-[#B79C85]" size={24} />
                <p className="mt-3 text-sm font-bold text-[#3B2A20]">No encontramos resultados</p>
                <p className="mt-1 text-xs text-[#8D7B6D]">
                  Prueba con otro nombre o cambia la categoría.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('Todos');
                  }}
                  className="mt-4 text-xs font-extrabold underline underline-offset-4"
                  style={{ color: activeAccent }}
                >
                  Limpiar búsqueda
                </button>
              </div>
            )}
          </section>

          {orderMessage && (
            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 shadow-sm">
              <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={20} />
              <div className="flex-1">
                <p className="text-xs font-extrabold">Estado de la solicitud</p>
                <p className="mt-1 text-xs leading-5">{orderMessage}</p>
              </div>
              <button
                type="button"
                onClick={() => setOrderMessage('')}
                aria-label="Cerrar mensaje"
                className="rounded-lg p-1 text-emerald-800 hover:bg-emerald-100"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {bookings.length > 0 && (
            <section className="mt-6 space-y-3 rounded-2xl border border-[#E6D8C8] bg-white p-4 shadow-sm">
              <div>
                <h2 className="text-sm font-black text-[#2A1D16]">Mis solicitudes de reserva</h2>
                <p className="mt-1 text-[10px] text-[#77685B]">El equipo de NELSMARI revisará tu solicitud. El pago se coordina después de la confirmación.</p>
              </div>
              {bookings.map((bk) => {
                const phone = config.whatsappPhone.replace(/\D/g, '');
                const paymentMessage = [
                  `Hola NELSMARI, mi reserva ya fue confirmada. Quiero coordinar el pago.`,
                  `Nombre: ${bk.clientName}`,
                  `Fecha: ${bk.date} · Hora: ${bk.timeSlot}`,
                  `Espacio: ${bk.chef}`,
                  `Experiencias: ${bk.servicesSummary}`,
                  `Total por pagar: ${money(bk.totalUsd)}`,
                ].join('\n');
                return (
                  <div key={bk.id} className="min-w-0 rounded-xl border border-[#EEE4D8] bg-[#FBF9F4] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#35251D]">{bk.date} · {bk.timeSlot}</p>
                      <span className={`rounded-full px-2 py-1 text-[9px] font-extrabold ${bk.status === 'Confirmada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}>
                        {bk.status}
                      </span>
                    </div>
                    <p className="mt-1 break-words text-[10px] text-[#665548]">{bk.servicesSummary} · {money(bk.totalUsd)}</p>
                    {bk.status === 'Confirmada' ? (
                      phone.length >= 8 ? (
                        <a
                          href={`https://wa.me/${phone}?text=${encodeURIComponent(paymentMessage)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-[#245B3D] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#19472F] sm:w-auto"
                        >
                          Continuar por WhatsApp para pagar
                        </a>
                      ) : (
                        <p className="mt-2 text-[10px] font-semibold text-[#8A5A24]">La reserva está confirmada. El negocio debe configurar su número de WhatsApp en Administración para habilitar el pago.</p>
                      )
                    ) : (
                      <p className="mt-2 text-[10px] font-semibold text-[#8A5A24]">Esperando confirmación del dueño. Aún no realices el pago.</p>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#E4D7C8] pt-6 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-2">
              <BrandLogoBadge
                brandName={config.brandName}
                logoCandidates={config.logoCandidates}
                accentColor={activeAccent}
                size={38}
              />
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-[#3A261C]">
                  {config.brandName}
                </p>
                <p className="text-[10px] text-[#907D6E]">{config.taglineSmallItalic}</p>
              </div>
            </div>
            <p className="text-[10px] text-[#9A8879]">
              {config.catalogHeading} · Agenda 24/7 · Club de fidelización
            </p>
          </div>
        </main>
      ) : (
        <main className="mx-auto w-full min-w-0 max-w-6xl overflow-x-hidden px-4 pb-12 pt-7 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-[1.5rem] border border-[#E6D8C8] bg-white/90 p-4 shadow-sm sm:flex-row sm:items-end sm:p-5">
            <div>
              <h1 className="text-3xl font-black tracking-[-0.04em] text-[#242820] sm:text-4xl">
                Centro de gestión
              </h1>
              <p className="mt-1 text-xs text-[#887568]">
                {config.clientLabel} activo:{' '}
                <strong className="rounded-md bg-[#FFF0D4] px-2 py-0.5 text-[#242820]">
                  {activeClientLabel}
                </strong>{' '}
                · {customerPoints} pts · {customerVisits}{' '}
                {customerVisits === 1 ? 'experiencia' : 'experiencias'} · {money(totalSpend)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode('client')}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#241914] px-4 py-3 text-xs font-extrabold text-white transition hover:opacity-90 sm:self-auto"
            >
              <Smartphone size={15} /> {config.ownerBackToCatalogLabel}
            </button>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
            <div className="min-w-0 space-y-5">
              <section className="h-fit min-w-0 rounded-[1.7rem] border border-[#E9DDCF] bg-white p-5 shadow-[0_8px_28px_rgba(62,38,22,0.055)] sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: `${activeAccent}1A`, color: activeAccent }}
                    >
                      <CalendarClock size={19} />
                    </div>
                    <div>
                      <h2 className="text-sm font-black text-[#2A1D16]">
                        Agenda y huecos libres 24/7
                      </h2>
                      <p className="text-[10px] text-[#85877B]">
                        {freeSlotsCount} huecos disponibles · {bookings.length}{' '}
                        {bookings.length === 1 ? 'ocupado' : 'ocupados'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingEnabled((prev) => !prev)}
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold transition ${
                      bookingEnabled
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                    }`}
                  >
                    {bookingEnabled ? 'Reservas · Demo' : 'Reservas pausadas'}
                  </button>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <select
                    value={bookingChef}
                    onChange={(e) => setBookingChef(e.target.value)}
                    aria-label="Espacio de reserva"
                    className="rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-2 text-xs font-bold text-[#2A1D16] outline-none focus:border-[#A88B5A]"
                  >
                    {config.chefs.map((chef) => (
                      <option key={chef} value={chef}>
                        {chef}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    aria-label="Fecha en agenda"
                    className="rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-2 text-xs font-semibold text-[#2A1D16] outline-none focus:border-[#A88B5A]"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {config.timeSlots247.map((slot) => {
                    const busy = bookedSlotsForSelection.has(slot);
                    return (
                      <span
                        key={slot}
                        className={`rounded-lg px-2 py-1 text-[10px] font-extrabold ${
                          busy
                            ? 'bg-rose-100 text-rose-800 line-through'
                            : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {slot} {busy ? '· Ocupado' : '· Libre'}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-4 max-h-52 space-y-2 overflow-y-auto pr-1">
                  {bookings.length > 0 ? (
                    bookings.map((bk) => (
                      <div
                        key={bk.id}
                        className="rounded-xl border border-[#EEE4D8] bg-[#FBF9F4] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-[#35251D]">
                          <span>
                            {bk.date} · {bk.timeSlot}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                              bk.status === 'Confirmada'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}>
                              {bk.status}
                            </span>
                            {bk.status !== 'Confirmada' && (
                              <button
                                type="button"
                                onClick={() => handleConfirmBooking(bk.id)}
                                className="rounded-md bg-emerald-700 px-2 py-1 text-[9px] font-extrabold text-white hover:bg-emerald-800"
                              >
                                Confirmar
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(bk.id)}
                              aria-label={`Liberar cita de ${bk.clientName}`}
                              className="rounded-md px-1.5 py-0.5 text-[9px] font-bold text-rose-700 hover:bg-rose-100"
                            >
                              Liberar
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 text-[11px] font-semibold text-[#5A4132]">
                          {bk.clientName} · {bk.chef}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-[#77796D]">
                          {bk.servicesSummary} ({money(bk.totalUsd)})
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="rounded-xl border border-dashed border-[#DCD5C8] bg-[#FBF9F4] px-3 py-4 text-center text-[11px] text-[#85877B]">
                      Todos los horarios están libres para agendar.
                    </p>
                  )}
                </div>
              </section>

              <section className="h-fit rounded-[1.7rem] border border-[#E9DDCF] bg-white p-5 shadow-[0_8px_28px_rgba(62,38,22,0.055)] sm:p-6">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${activeAccent}1A`, color: activeAccent }}
                  >
                    <History size={19} />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-[#2A1D16]">Movimientos de beneficios</h2>
                    <p className="text-[10px] text-[#85877B]">
                      {activeClientLabel} · Consumo: <strong>{money(totalSpend)}</strong> · Visitas:{' '}
                      <strong>{customerVisits}</strong>
                    </p>
                  </div>
                </div>

                <div className="mt-4 max-h-52 space-y-2 overflow-y-auto pr-1">
                  {transactions.length > 0 ? (
                    transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#EEE4D8] bg-[#FBF9F4] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-[#35251D]">{tx.label}</p>
                          <p className="text-[9px] text-[#9A8777]">{tx.createdAt}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            tx.pointsDelta >= 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {tx.pointsDelta >= 0 ? `+${tx.pointsDelta}` : tx.pointsDelta} pts
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="rounded-xl border border-dashed border-[#DCD5C8] bg-[#FBF9F4] px-3 py-4 text-center text-[11px] text-[#85877B]">
                      Todavía no hay movimientos en esta demo.
                    </p>
                  )}
                </div>
              </section>

              <section className="h-fit rounded-[1.7rem] border border-[#E9DDCF] bg-white p-5 shadow-[0_8px_28px_rgba(62,38,22,0.055)] sm:p-6">
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
                    WhatsApp del negocio (opcional)
                  </span>
                  <input
                    inputMode="tel"
                    placeholder="Número con código de país, ej. 59399XXXXXXXX"
                    value={config.whatsappPhone}
                    onChange={(event) =>
                      setConfig((current) => ({
                        ...current,
                        whatsappPhone: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-semibold outline-none focus:border-[#A88B5A] focus:ring-4 focus:ring-[#A88B5A]/10"
                  />
                </label>
              </section>
            </div>

            <div className="min-w-0 space-y-5">
              <section className="min-w-0 rounded-[1.7rem] border border-[#E9DDCF] bg-white p-5 shadow-[0_8px_28px_rgba(62,38,22,0.055)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0D4] text-[#AB711D]">
                      <Award size={21} />
                    </div>
                    <div>
                      <h2 className="text-base font-black text-[#2A1D16]">
                        Cliente, fidelización y regreso rápido
                      </h2>
                      <p className="text-[10px] text-[#85877B]">
                        Cliente: <strong className="text-[#2A1D16]">{activeClientLabel}</strong> ·
                        Reglas de puntos, canjes y regreso del comensal
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetPointsFromZero}
                    className="rounded-lg border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-1.5 text-[10px] font-extrabold text-[#35251D] transition hover:bg-[#F5EFE6]"
                  >
                    Resetear beneficios a 0
                  </button>
                </div>

                <div className="mt-4 rounded-2xl border border-[#EEE4D8] bg-[#FBF9F4] p-3.5">
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
                      Nombre del cliente en el club
                    </span>
                    <input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nombre del cliente"
                      className="w-full rounded-xl border border-[#DCD5C8] bg-white px-3.5 py-2.5 text-xs font-bold text-[#2A1D16] outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEE4D8] bg-[#FBF9F4] p-3">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
                      Estado asignado a {activeClientLabel}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#2A1D16]">
                      {isFrequentCustomer ? 'Frecuente' : 'Nuevo'} · {customerPoints} pts ·{' '}
                      {customerVisits} {customerVisits === 1 ? 'experiencia' : 'experiencias'} ·{' '}
                      {money(totalSpend)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleManualPointsAdjust(-10)}
                    className="rounded-lg border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-1.5 text-[10px] font-extrabold text-[#35251D] hover:bg-[#F5EFE6]"
                  >
                    -10 pts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleManualPointsAdjust(10)}
                    className="rounded-lg border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-1.5 text-[10px] font-extrabold text-[#35251D] hover:bg-[#F5EFE6]"
                  >
                    +10 pts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleManualPointsAdjust(50)}
                    className="rounded-lg border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-1.5 text-[10px] font-extrabold text-[#35251D] hover:bg-[#F5EFE6]"
                  >
                    +50 pts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleManualPointsAdjust(100)}
                    className="rounded-lg border border-[#DCD5C8] bg-[#FBF9F4] px-3 py-1.5 text-[10px] font-extrabold text-[#35251D] hover:bg-[#F5EFE6]"
                  >
                    +100 pts
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
                      Ventana regreso rápido (días)
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={config.loyalty.fastReturnDays}
                      onChange={(event) =>
                        updateLoyalty({
                          fastReturnDays: Math.max(1, Number(event.target.value) || 1),
                        })
                      }
                      className="block w-full min-w-0 max-w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-bold outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
                      Bono beneficios regreso rápido
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={config.loyalty.fastReturnBonusPoints}
                      onChange={(event) =>
                        updateLoyalty({
                          fastReturnBonusPoints: Math.max(0, Number(event.target.value) || 0),
                        })
                      }
                      className="block w-full min-w-0 max-w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-bold outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
                      Puntos por cada $1 de consumo
                    </span>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={config.loyalty.pointsPerDollar}
                      onChange={(event) =>
                        updateLoyalty({
                          pointsPerDollar: Math.max(1, Math.floor(Number(event.target.value) || 1)),
                        })
                      }
                      className="block w-full min-w-0 max-w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-bold outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
Puntos para desbloquear el primer beneficio
                    </span>
                    <input
                      type="number"
                      min={50}
                      value={config.loyalty.rewardGoal}
                      onChange={(event) =>
                        updateLoyalty({
                          rewardGoal: Math.max(50, Number(event.target.value) || 50),
                        })
                      }
                      className="block w-full min-w-0 max-w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-bold outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
Valor del primer beneficio ($)
                    </span>
                    <input
                      type="number"
                      min={0.5}
                      step="0.25"
                      value={config.loyalty.rewardDiscount}
                      onChange={(event) =>
                        updateLoyalty({
                          rewardDiscount: Math.max(0.5, Number(event.target.value) || 0.5),
                        })
                      }
                      className="block w-full min-w-0 max-w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-bold outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
Consumo mínimo para canjear ($)
                    </span>
                    <input
                      type="number"
                      min={1}
                      step="0.5"
                      value={config.loyalty.minOrderForBaseReward}
                      onChange={(event) =>
                        updateLoyalty({
                          minOrderForBaseReward: Math.max(1, Number(event.target.value) || 1),
                        })
                      }
                      className="block w-full min-w-0 max-w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-bold outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[#806D5F]">
                      Nombre de la experiencia especial base
                    </span>
                    <input
                      value={config.loyalty.rewardTitle}
                      onChange={(event) => updateLoyalty({ rewardTitle: event.target.value })}
                      className="w-full rounded-xl border border-[#DCD5C8] bg-[#FBF9F4] px-3.5 py-3 text-xs font-semibold outline-none focus:border-[#A88B5A]"
                    />
                  </label>
                </div>
                <p className="mt-3 rounded-xl border border-[#D9E2D2] bg-[#F2F6EF] px-3 py-2.5 text-[10px] leading-relaxed text-[#4D6048]">
                  Regla sugerida: 1 punto por cada $1 pagado. Los beneficios se proyectan al seleccionar productos y se acreditan únicamente cuando el dueño confirma la reserva. El descuento aplicado nunca supera el 10% del subtotal; configura precios y márgenes antes de activar el programa real.
                </p>
              </section>

              <section className="min-w-0 w-full overflow-hidden rounded-[1.7rem] border border-[#E9DDCF] bg-white p-4 shadow-[0_8px_28px_rgba(62,38,22,0.055)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: `${activeAccent}1A`, color: activeAccent }}
                    >
                      <Utensils size={21} />
                    </div>
                    <div>
                      <h2 className="text-base font-black text-[#2A1D16]">
                        {config.catalogHeading} y disponibilidad
                      </h2>
                      <p className="text-[10px] text-[#85877B]">
                        Agrega ítems, edita precios o marca agotados
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#F8F1E6] px-3 py-1.5 text-[10px] font-extrabold text-[#81674F]">
                    {config.items.length} opciones
                  </span>
                </div>

                <div className="mt-4 grid min-w-0 grid-cols-1 gap-2.5 rounded-2xl border border-[#EEE4D8] bg-[#FBF9F4] p-3.5 sm:grid-cols-2">
                  <input
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Nombre del nuevo menú o experiencia"
                    className="w-full min-w-0 rounded-xl border border-[#DCD5C8] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#A88B5A]"
                  />
                  <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={newItemPrice}
                      onChange={(e) => setNewItemPrice(e.target.value)}
                      placeholder="Precio ($)"
                      className="rounded-xl border border-[#DCD5C8] bg-white px-3 py-2 text-xs font-bold outline-none focus:border-[#A88B5A]"
                    />
                    <select
                      value={newItemCategory}
                      onChange={(e) => setNewItemCategory(e.target.value)}
                      className="rounded-xl border border-[#DCD5C8] bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#A88B5A]"
                    >
                      {config.categories
                        .filter((c) => c !== 'Todos')
                        .map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                    </select>
                  </div>
                  <input
                    value={newItemTag}
                    onChange={(e) => setNewItemTag(e.target.value)}
                    placeholder="Etiqueta opcional (ej. Favorito)"
                    className="rounded-xl border border-[#DCD5C8] bg-white px-3 py-2 text-xs outline-none focus:border-[#A88B5A]"
                  />
                  <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
                    <input
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      placeholder="Descripción corta"
                      className="min-w-0 flex-1 rounded-xl border border-[#DCD5C8] bg-white px-3 py-2 text-xs outline-none focus:border-[#A88B5A]"
                    />
                    <button
                      type="button"
                      onClick={handleAddCatalogItem}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#241914] px-3.5 py-2 text-xs font-extrabold text-white transition hover:opacity-90"
                    >
                      <Plus size={14} /> Añadir
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  {config.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-2xl border border-[#EEE4D8] bg-[#FBF9F4] p-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#35251D]">{item.name}</p>
                        <p className="mt-1 text-[10px] text-[#9A8777]">
                          {item.category} · +{Math.floor(item.price * config.loyalty.pointsPerDollar)}{' '}
                          pts
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <label className="flex items-center gap-1.5 rounded-lg border border-[#DCD5C8] bg-white px-2.5 py-2">
                          <span className="text-[10px] font-bold text-[#77796D]">$</span>
                          <input
                            type="number"
                            min={0}
                            step="0.25"
                            value={item.price}
                            aria-label={`Precio de ${item.name}`}
                            onChange={(event) =>
                              updateItem(item.id, {
                                price: Math.max(0, Number(event.target.value) || 0),
                              })
                            }
                            className="w-16 bg-transparent text-xs font-black text-[#35251D] outline-none"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => updateItem(item.id, { available: !item.available })}
                          className={`min-w-[104px] rounded-lg px-3 py-2 text-[10px] font-extrabold transition ${
                            item.available
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {item.available ? 'Disponible' : 'Agotado'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCatalogItem(item.id)}
                          aria-label={`Eliminar ${item.name}`}
                          className="rounded-lg border border-[#DCD5C8] bg-white p-2 text-[#6E5A51] transition hover:border-rose-200 hover:text-[#B91C24]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7CE95] bg-[#FFF6DF] p-4">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 text-[#515C49]">
              <AbbaMendBadge />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold">
                  * DEMO: los beneficios, pedidos y reservas se guardan en este navegador para realizar pruebas.
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-extrabold">
                  <a
                    href="https://wa.me/593981833974"
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-[#515C49]/40 underline-offset-2 hover:text-[#3E2B0D]"
                  >
                    WhatsApp: +593 98 183 3974
                  </a>
                  <span className="text-[#9A7635]">Invierte con AbbaMend</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={resetPointsFromZero}
              className="rounded-lg border border-[#D7BD80] bg-white/70 px-3 py-2 text-[10px] font-extrabold text-[#515C49] transition hover:bg-white"
            >
              Reiniciar todo a 0
            </button>
          </div>
        </main>
      )}

      {mode === 'client' && itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5D7C5] bg-[#FFFCF7]/95 px-3 py-3 shadow-[0_-12px_38px_rgba(45,28,18,0.13)] backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex min-w-0 items-center gap-3 text-left"
            >
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#241914] text-[#F5CA5B]">
                <ShoppingBag size={19} />
                <span
                  className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#FFFCF7] px-1 text-[9px] font-black"
                  style={{ backgroundColor: activeAccent, color: accentBtnText }}
                >
                  {itemCount}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8F7968]">
                  Tu pedido · {bookingEnabled ? `${bookingDate} ${bookingTime}` : 'Directo'}
                </p>
                <p className="truncate text-lg font-black text-[#242820]">{money(totalToPay)}</p>
              </div>
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-[10px] font-bold text-[#A1762B]">
                +{earnedPoints} beneficios estimados
              </p>
              {discountAmount > 0 && (
                <p className="text-[9px] font-bold text-emerald-700">
                  Beneficio aplicado (-{money(discountAmount)})
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-[11px] font-extrabold shadow-lg transition hover:-translate-y-0.5 sm:px-6"
              style={{ backgroundColor: activeAccent, color: accentBtnText }}
            >
              Revisar pedido <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#170F0C]/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="card-in flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[2rem] bg-[#FFFCF7] shadow-2xl sm:max-h-[90dvh] sm:rounded-[2rem]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#E9DDCF] bg-[#FFF3D9] px-5 py-4 sm:px-6">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#9A6B16]">
                  {config.brandName} · {freeSlotsCount} huecos libres
                </p>
                <h2 id="cart-title" className="mt-0.5 text-lg font-black text-[#241914]">
                  Tu reserva y pedido
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Cerrar carrito"
                className="rounded-xl bg-[#241914] p-2 text-white transition hover:bg-[#493326]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 sm:p-6">
              <div className="rounded-2xl border border-[#E6D8C8] bg-[#FBF9F4] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2A1D16]">
                    <CalendarClock size={14} style={{ color: activeAccent }} /> Horarios y huecos
                    disponibles 24/7
                  </span>
                  <button
                    type="button"
                    onClick={() => setBookingEnabled((prev) => !prev)}
                    className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold ${
                      bookingEnabled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#E9DCCB] text-[#5A4132]'
                    }`}
                  >
                    {bookingEnabled ? 'Incluir turno' : 'Solo consulta'}
                  </button>
                </div>

                {bookingEnabled && (
                  <div className="mt-3 space-y-2.5">
                    <div className="grid gap-2 sm:grid-cols-3">
                      <label className="block">
                        <span className="mb-1 flex items-center gap-1 text-[9px] font-bold uppercase text-[#806D5F]">
                          <UserCheck size={11} /> Cliente
                        </span>
                        <input
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Tu nombre"
                          className="w-full rounded-xl border border-[#DCD5C8] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#A88B5A]"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 flex items-center gap-1 text-[9px] font-bold uppercase text-[#806D5F]">
                          <Utensils size={11} /> Espacio
                        </span>
                        <select
                          value={bookingChef}
                          onChange={(e) => setBookingChef(e.target.value)}
                          className="w-full rounded-xl border border-[#DCD5C8] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#A88B5A]"
                        >
                          {config.chefs.map((chef) => (
                            <option key={chef} value={chef}>
                              {chef}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1 flex items-center gap-1 text-[9px] font-bold uppercase text-[#806D5F]">
                          <CalendarClock size={11} /> Fecha
                        </span>
                        <input
                          type="date"
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          className="w-full rounded-xl border border-[#DCD5C8] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#A88B5A]"
                        />
                      </label>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[9px] font-bold uppercase text-[#806D5F]">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} /> Huecos del día ({freeSlotsCount} libres)
                        </span>
                        <span>
                          {isSelectedSlotFree
                            ? `Hueco ${bookingTime} libre`
                            : `Hueco ${bookingTime} ocupado`}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {config.timeSlots247.map((slot) => {
                          const busy = bookedSlotsForSelection.has(slot);
                          const selected = bookingTime === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={busy}
                              onClick={() => setBookingTime(slot)}
                              className={`rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold transition ${
                                busy
                                  ? 'cursor-not-allowed bg-rose-100/80 text-rose-400 line-through'
                                  : selected
                                    ? 'text-[#1E140E] shadow-sm'
                                    : 'border border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100'
                              }`}
                              style={
                                !busy && selected
                                  ? { backgroundColor: activeAccent }
                                  : undefined
                              }
                            >
                              {slot} {busy ? '· Ocupado' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {cartItems.map(({ item, quantity }) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#E7E0D4] bg-white p-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#303A30] text-[#D7C49D]">
                      {renderCategoryIcon(item.category)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-[#35251D]">{item.name}</p>
                      <p className="mt-1 text-[10px] text-[#85877B]">
                        {money(item.price)} por unidad
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-xl bg-[#F8F1E7] p-1">
                      <button
                        type="button"
                        aria-label="Restar"
                        onClick={() => changeQuantity(item.id, -1)}
                        className="rounded-lg p-1.5 text-[#664B39] hover:bg-white"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-5 text-center text-xs font-black text-[#2B1D16]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Sumar"
                        onClick={() => changeQuantity(item.id, 1)}
                        className="rounded-lg p-1.5 hover:bg-white"
                        style={{ color: activeAccent }}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <p className="w-20 text-right text-xs font-black text-[#303A30]">
                      {money(item.price * quantity)}
                    </p>
                  </div>
                ))}
                {cartItems.length === 0 && (
                  <p className="py-8 text-center text-xs text-[#77796D]">Tu carrito está vacío.</p>
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-[#E9DDCF] bg-[#FAF5EC] p-4 sm:p-6">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[#8B7869]">
                  <span>Subtotal</span>
                  <span>{money(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-bold text-emerald-700">
                    <span>Beneficio de cliente (-{activeRewardGoal} pts)</span>
                    <span>-{money(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#E5D7C5] pt-3 text-base font-black text-[#242820]">
                  <span>Valor por confirmar</span>
                  <span>{money(totalToPay)}</span>
                </div>
                <p className="text-[10px] font-bold text-[#A1762B]">
                  {isRedeemActive
                    ? `Canjearás ${activeRewardGoal} pts (-${money(discountAmount)}) y sumarás +${earnedPoints} pts (saldo estimado: ${pointsAfterOrder} pts).`
                    : `Tu solicitud será enviada al restaurante${fastReturnBonus > 0 ? ` (+${fastReturnBonus} por regreso ≤ ${config.loyalty.fastReturnDays}d)` : ''} · saldo estimado: ${pointsAfterOrder} pts.`}
                </p>
              </div>
              <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCart({});
                    setRedeemReward(false);
                  }}
                  className="flex items-center justify-center rounded-xl border border-[#E6D8C8] bg-white px-4 py-3 text-[#8A7160] transition hover:border-rose-200 hover:text-[#B91C24]"
                  aria-label="Vaciar carrito"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  type="button"
                  disabled={cartItems.length === 0 || (bookingEnabled && !isSelectedSlotFree)}
                  onClick={handleCheckout}
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ backgroundColor: activeAccent, color: accentBtnText }}
                >
                  <Send size={15} />{' '}
                  {bookingEnabled
                    ? isSelectedSlotFree
                      ? `Solicitar reserva · ${bookingTime}`
                      : 'Horario ocupado'
                    : 'Solicitar disponibilidad'}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
