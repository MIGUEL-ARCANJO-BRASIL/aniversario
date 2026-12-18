import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  X,
  Lock,
  LogOut,
  Users,
  Gift,
  MessageSquareText,
  CalendarCog,
  Download,
  Trash2,
  Plus,
  Pencil,
  RotateCcw,
  Upload,
  Check,
  Phone,
  Database,
  Cloud,
  KeyRound,
  Unlock,
} from 'lucide-react';
import type {
  AppData,
  CelebrantId,
  CelebrantProfile,
  EventInfo,
  GiftItem,
  RsvpEntry,
  StorageMode,
} from '../types';
import {
  buildWhatsAppUrl,
  compressImageFile,
  exportRsvpsToCsv,
  formatShortDateTime,
  generateId,
  totalHeadcount,
} from '../utils/formatters';

interface HostPanelProps {
  isOpen: boolean;
  data: AppData;
  storageMode: StorageMode;
  initialHost: CelebrantId;
  onClose: () => void;
  onUpdateEvent: (nextEvent: EventInfo) => void;
  onUpdateProfile: (id: CelebrantId, updater: (prev: CelebrantProfile) => CelebrantProfile) => void;
  onResetDemo: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

type AdminSection = 'guests' | 'profile' | 'gifts' | 'event';

const EMPTY_GIFT_DRAFT: Omit<GiftItem, 'id'> = {
  name: '',
  description: '',
  priceRange: '',
  storeUrl: '',
  imageUrl: '',
};

export function HostPanel({
  isOpen,
  data,
  storageMode,
  initialHost,
  onClose,
  onUpdateEvent,
  onUpdateProfile,
  onResetDemo,
  onNotify,
}: HostPanelProps) {
  const [selectedHost, setSelectedHost] = useState<CelebrantId>(initialHost);
  const [authenticatedHost, setAuthenticatedHost] = useState<CelebrantId | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [section, setSection] = useState<AdminSection>('guests');

  // Guest controls
  const [guestSearch, setGuestSearch] = useState('');
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestCompanions, setNewGuestCompanions] = useState(0);
  const [showAddGuest, setShowAddGuest] = useState(false);

  // Gift controls
  const [editingGiftId, setEditingGiftId] = useState<string | null>(null);
  const [showGiftForm, setShowGiftForm] = useState(false);
  const [giftDraft, setGiftDraft] = useState(EMPTY_GIFT_DRAFT);

  // Profile & Event local drafts
  const [profileDraft, setProfileDraft] = useState<CelebrantProfile | null>(null);
  const [eventDraft, setEventDraft] = useState<EventInfo | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingGiftImg, setUploadingGiftImg] = useState(false);

  useEffect(() => {
    if (isOpen && !authenticatedHost) {
      setSelectedHost(initialHost);
      setPinError('');
    }
  }, [isOpen, initialHost, authenticatedHost]);

  if (!isOpen) return null;

  const activeHostId = authenticatedHost ?? selectedHost;
  const activeProfile = data.celebrants[activeHostId];
  const isDefaultPin =
    (selectedHost === 'tia' && data.celebrants.tia.hostPin === '1234') ||
    (selectedHost === 'miguel' && data.celebrants.miguel.hostPin === '5678');

  const openSection = (next: AdminSection, hostId: CelebrantId = activeHostId) => {
    setSection(next);
    if (next === 'profile') {
      setProfileDraft(structuredClone(data.celebrants[hostId]));
    } else if (next === 'event') {
      setEventDraft(structuredClone(data.event));
    }
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const expected = data.celebrants[selectedHost].hostPin;
    if (pinInput.trim() !== expected) {
      setPinError('PIN incorreto. Tente novamente.');
      return;
    }
    setPinError('');
    setPinInput('');
    setAuthenticatedHost(selectedHost);
    setProfileDraft(structuredClone(data.celebrants[selectedHost]));
    setEventDraft(structuredClone(data.event));
    setSection('guests');
    onNotify(`Bem-vindo(a), ${data.celebrants[selectedHost].displayName}!`, 'info');
  };

  const handleLogout = () => {
    setAuthenticatedHost(null);
    setPinInput('');
    setPinError('');
    setShowGiftForm(false);
    setEditingGiftId(null);
    setShowAddGuest(false);
  };

  const handleAddGuest = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newGuestName.trim();
    if (cleaned.length < 2) return;
    const entry: RsvpEntry = {
      id: generateId('rsvp'),
      name: cleaned,
      phone: newGuestPhone.trim() || undefined,
      companions: newGuestCompanions,
      confirmedAt: new Date().toISOString(),
    };
    onUpdateProfile(activeHostId, (prev) => ({
      ...prev,
      rsvps: [entry, ...prev.rsvps],
    }));
    setNewGuestName('');
    setNewGuestPhone('');
    setNewGuestCompanions(0);
    setShowAddGuest(false);
    onNotify('Convidado adicionado à lista!');
  };

  const handleDeleteGuest = (guest: RsvpEntry) => {
    if (!window.confirm(`Remover "${guest.name}" da lista de confirmados?`)) return;
    onUpdateProfile(activeHostId, (prev) => ({
      ...prev,
      rsvps: prev.rsvps.filter((r) => r.id !== guest.id),
    }));
    onNotify('Convidado removido.', 'info');
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!profileDraft) return;
    const nextPin = profileDraft.hostPin.trim();
    if (nextPin.length < 4) {
      onNotify('O PIN deve ter pelo menos 4 caracteres.', 'error');
      return;
    }
    onUpdateProfile(activeHostId, (prev) => ({
      ...prev,
      tabLabel: profileDraft.tabLabel.trim() || prev.tabLabel,
      displayName: profileDraft.displayName.trim() || prev.displayName,
      roleTag: profileDraft.roleTag.trim() || prev.roleTag,
      greetingTitle: profileDraft.greetingTitle.trim() || prev.greetingTitle,
      message: profileDraft.message.trim(),
      photoUrl: profileDraft.photoUrl.trim(),
      hostPin: nextPin,
      pix: {
        key: profileDraft.pix.key.trim(),
        keyType: profileDraft.pix.keyType.trim(),
        holderName: profileDraft.pix.holderName.trim(),
        bank: profileDraft.pix.bank?.trim() || '',
        message: profileDraft.pix.message?.trim() || '',
      },
    }));
    onNotify('Mensagem, foto e Pix atualizados!');
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profileDraft) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFile(file, 760, 0.78);
      setProfileDraft({ ...profileDraft, photoUrl: dataUrl });
      onNotify('Foto carregada! Clique em "Salvar Alterações".', 'info');
    } catch {
      onNotify('Erro ao carregar imagem.', 'error');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleGiftImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGiftImg(true);
    try {
      const dataUrl = await compressImageFile(file, 640, 0.75);
      setGiftDraft((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch {
      onNotify('Erro ao carregar imagem do presente.', 'error');
    } finally {
      setUploadingGiftImg(false);
      e.target.value = '';
    }
  };

  const openNewGiftForm = () => {
    setEditingGiftId(null);
    setGiftDraft(EMPTY_GIFT_DRAFT);
    setShowGiftForm(true);
  };

  const openEditGiftForm = (gift: GiftItem) => {
    setEditingGiftId(gift.id);
    setGiftDraft({
      name: gift.name,
      description: gift.description || '',
      priceRange: gift.priceRange || '',
      storeUrl: gift.storeUrl || '',
      imageUrl: gift.imageUrl || '',
    });
    setShowGiftForm(true);
  };

  const handleSaveGift = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = giftDraft.name.trim();
    if (!cleanedName) return;

    if (editingGiftId) {
      onUpdateProfile(activeHostId, (prev) => ({
        ...prev,
        gifts: prev.gifts.map((g) =>
          g.id === editingGiftId
            ? {
              ...g,
              name: cleanedName,
              description: giftDraft.description?.trim() || undefined,
              priceRange: giftDraft.priceRange?.trim() || undefined,
              storeUrl: giftDraft.storeUrl?.trim() || undefined,
              imageUrl: giftDraft.imageUrl?.trim() || undefined,
            }
            : g
        ),
      }));
      onNotify('Presente atualizado!');
    } else {
      const newGift: GiftItem = {
        id: generateId('gift'),
        name: cleanedName,
        description: giftDraft.description?.trim() || undefined,
        priceRange: giftDraft.priceRange?.trim() || undefined,
        storeUrl: giftDraft.storeUrl?.trim() || undefined,
        imageUrl: giftDraft.imageUrl?.trim() || undefined,
      };
      onUpdateProfile(activeHostId, (prev) => ({
        ...prev,
        gifts: [newGift, ...prev.gifts],
      }));
      onNotify('Novo presente adicionado!');
    }

    setShowGiftForm(false);
    setEditingGiftId(null);
    setGiftDraft(EMPTY_GIFT_DRAFT);
  };

  const handleDeleteGift = (gift: GiftItem) => {
    if (!window.confirm(`Excluir o presente "${gift.name}"?`)) return;
    onUpdateProfile(activeHostId, (prev) => ({
      ...prev,
      gifts: prev.gifts.filter((g) => g.id !== gift.id),
    }));
    onNotify('Presente excluído.', 'info');
  };

  const handleSaveEvent = (e: FormEvent) => {
    e.preventDefault();
    if (!eventDraft) return;
    onUpdateEvent({
      ...eventDraft,
      title: eventDraft.title.trim() || data.event.title,
      subtitle: eventDraft.subtitle.trim(),
      venueName: eventDraft.venueName.trim() || data.event.venueName,
      address: eventDraft.address.trim() || data.event.address,
      reference: eventDraft.reference?.trim() || '',
      googleMapsUrl: eventDraft.googleMapsUrl.trim(),
      wazeUrl: eventDraft.wazeUrl.trim(),
      dressCode: eventDraft.dressCode?.trim() || '',
    });
    onNotify('Informações do evento atualizadas!');
  };

  const handleExportJsonBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'backup-aniversario.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Backup JSON baixado!', 'info');
  };

  const filteredGuests = activeProfile.rsvps
    .slice()
    .sort((a, b) => b.confirmedAt.localeCompare(a.confirmedAt))
    .filter((r) => r.name.toLowerCase().includes(guestSearch.trim().toLowerCase()));

  const headcount = totalHeadcount(activeProfile.rsvps);
  const totalCompanions = Math.max(0, headcount - activeProfile.rsvps.length);
  const hostAccent = activeHostId === 'tia' ? '#C86D51' : '#1E3A5F';
  const hostSoft = activeHostId === 'tia' ? '#FDF2F0' : '#EFF6FF';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Área dos Anfitriões"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[24px] bg-[#F8F9FA] shadow-2xl sm:max-h-[88vh] sm:rounded-[24px]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
              style={{ backgroundColor: authenticatedHost ? hostAccent : '#1F2937' }}
            >
              {authenticatedHost ? (
                <Unlock className="h-5 w-5" />
              ) : (
                <Lock className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display truncate text-lg font-semibold text-[#1F2937] sm:text-xl">
                {authenticatedHost
                  ? `Painel — ${activeProfile.displayName}`
                  : 'Área dos Anfitriões'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                {storageMode === 'firebase' ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <Cloud className="h-3.5 w-3.5" />
                    Sincronizado (Firebase)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#6B7280]">
                    <Database className="h-3.5 w-3.5" />
                    Modo local (este navegador)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {authenticatedHost && (
              <button
                type="button"
                onClick={handleLogout}
                title="Trocar anfitrião ou sair"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#4B5563] transition hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Trocar / Sair</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel"
              className="rounded-xl p-2 text-[#6B7280] transition hover:bg-slate-100 hover:text-[#1F2937] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!authenticatedHost ? (
          <div className="overflow-y-auto p-5 sm:p-8">
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <p className="text-center text-sm text-[#4B5563]">
                Escolha qual espaço você deseja gerenciar e digite seu PIN de acesso.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {(['tia', 'miguel'] as CelebrantId[]).map((id) => {
                  const selected = selectedHost === id;
                  const accent = id === 'tia' ? '#C86D51' : '#1E3A5F';
                  const soft = id === 'tia' ? '#FDF2F0' : '#EFF6FF';
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setSelectedHost(id);
                        setPinError('');
                      }}
                      className="rounded-xl border-2 px-3 py-3 text-center transition cursor-pointer"
                      style={{
                        borderColor: selected ? accent : '#E5E7EB',
                        backgroundColor: selected ? soft : '#FFFFFF',
                        color: selected ? accent : '#374151',
                      }}
                    >
                      <span className="font-display block text-base font-semibold">
                        {data.celebrants[id].tabLabel}
                      </span>
                      <span className="mt-0.5 block text-[11px] opacity-80">
                        {data.celebrants[id].rsvps.length} confirm.
                      </span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="host-pin"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#374151]"
                  >
                    <KeyRound className="h-4 w-4 text-[#6B7280]" />
                    PIN de {data.celebrants[selectedHost].tabLabel}
                  </label>
                  <input
                    id="host-pin"
                    type="password"
                    inputMode="numeric"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      if (pinError) setPinError('');
                    }}
                    placeholder="Digite o PIN (ex: 4 dígitos)"
                    autoFocus
                    className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-4 py-3 text-center text-lg font-semibold tracking-[0.35em] text-[#1F2937] focus:border-slate-400 focus:outline-none"
                  />
                  {pinError && (
                    <p className="mt-1.5 text-center text-xs font-medium text-red-600">
                      {pinError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition cursor-pointer"
                  style={{
                    backgroundColor: selectedHost === 'tia' ? '#C86D51' : '#1E3A5F',
                  }}
                >
                  Entrar no Painel
                </button>
              </form>

              {isDefaultPin && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs text-amber-900">
                  <strong>Primeiro acesso (demo):</strong> PIN inicial de{' '}
                  {data.celebrants[selectedHost].tabLabel} é{' '}
                  <code className="rounded bg-white/80 px-1.5 py-0.5 font-bold">
                    {data.celebrants[selectedHost].hostPin}
                  </code>
                  . Você pode alterar em &ldquo;Mensagem &amp; Pix&rdquo;.
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="border-b border-slate-200/80 bg-white px-4 pt-2 sm:px-6">
              <div className="flex gap-1 overflow-x-auto pb-0">
                {(
                  [
                    { id: 'guests', label: 'Convidados', icon: Users },
                    { id: 'profile', label: 'Mensagem & Pix', icon: MessageSquareText },
                    { id: 'gifts', label: 'Presentes', icon: Gift },
                    { id: 'event', label: 'Evento', icon: CalendarCog },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openSection(item.id)}
                      className="flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-medium transition cursor-pointer"
                      style={{
                        borderColor: active ? hostAccent : 'transparent',
                        color: active ? hostAccent : '#6B7280',
                      }}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Admin Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* --- GUESTS TAB --- */}
              {section === 'guests' && (
                <div className="space-y-4">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-center sm:p-4">
                      <p className="font-display text-2xl font-semibold text-[#1F2937] sm:text-3xl">
                        {headcount}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#6B7280] sm:text-xs">
                        Total de pessoas
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-center sm:p-4">
                      <p className="font-display text-2xl font-semibold text-[#1F2937] sm:text-3xl">
                        {activeProfile.rsvps.length}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#6B7280] sm:text-xs">
                        Confirmações
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-center sm:p-4">
                      <p className="font-display text-2xl font-semibold text-[#1F2937] sm:text-3xl">
                        {totalCompanions}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#6B7280] sm:text-xs">
                        Acompanhantes
                      </p>
                    </div>
                  </div>

                  {/* Toolbar */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <input
                      type="text"
                      value={guestSearch}
                      onChange={(e) => setGuestSearch(e.target.value)}
                      placeholder="Buscar convidado..."
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#1F2937] sm:w-60 focus:border-slate-400 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddGuest((v) => !v)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white cursor-pointer sm:flex-initial"
                        style={{ backgroundColor: hostAccent }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Adicionar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          exportRsvpsToCsv(activeProfile.displayName, activeProfile.rsvps)
                        }
                        disabled={activeProfile.rsvps.length === 0}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer sm:flex-initial"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Exportar CSV
                      </button>
                    </div>
                  </div>

                  {/* Add Guest Inline Form */}
                  {showAddGuest && (
                    <form
                      onSubmit={handleAddGuest}
                      className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
                    >
                      <p className="text-sm font-semibold text-[#1F2937]">
                        Adicionar convidado manualmente
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <input
                          type="text"
                          required
                          value={newGuestName}
                          onChange={(e) => setNewGuestName(e.target.value)}
                          placeholder="Nome completo"
                          className="rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-sm sm:col-span-1"
                        />
                        <input
                          type="tel"
                          value={newGuestPhone}
                          onChange={(e) => setNewGuestPhone(e.target.value)}
                          placeholder="WhatsApp (opcional)"
                          className="rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-sm"
                        />
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={newGuestCompanions}
                          onChange={(e) =>
                            setNewGuestCompanions(Math.max(0, Number(e.target.value) || 0))
                          }
                          placeholder="Acompanhantes"
                          className="rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAddGuest(false)}
                          className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-[#4B5563] cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                          style={{ backgroundColor: hostAccent }}
                        >
                          Salvar Convidado
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Guest List */}
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
                    {filteredGuests.length === 0 ? (
                      <p className="py-10 text-center text-sm text-[#6B7280]">
                        Nenhum convidado encontrado.
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {filteredGuests.map((guest) => (
                          <li
                            key={guest.id}
                            className="flex items-start justify-between gap-3 p-3.5 sm:px-4"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-[#1F2937]">
                                  {guest.name}
                                </p>
                                <span
                                  className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                                  style={{ backgroundColor: hostSoft, color: hostAccent }}
                                >
                                  {guest.companions > 0
                                    ? `+${guest.companions} acomp. (${1 + guest.companions})`
                                    : '1 pessoa'}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-[#6B7280]">
                                {guest.phone ? `${guest.phone} • ` : ''}
                                {formatShortDateTime(guest.confirmedAt)}
                              </p>
                              {guest.note && (
                                <p className="mt-1 text-xs italic text-[#4B5563]">
                                  &ldquo;{guest.note}&rdquo;
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              {guest.phone && (
                                <a
                                  href={buildWhatsAppUrl(
                                    guest.phone,
                                    `Oi ${guest.name.split(' ')[0]}! Obrigado(a) por confirmar presença no aniversário!`
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Chamar no WhatsApp"
                                  className="rounded-lg p-2 text-emerald-700 transition hover:bg-emerald-50"
                                >
                                  <Phone className="h-4 w-4" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteGuest(guest)}
                                title="Remover convidado"
                                className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* --- PROFILE / MESSAGE & PIX TAB --- */}
              {section === 'profile' && profileDraft && (
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 space-y-4">
                    <h3 className="font-display text-base font-semibold text-[#1F2937]">
                      Perfil &amp; Mensagem de Boas-vindas
                    </h3>

                    {/* Photo Editor */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200"
                        style={{ backgroundColor: hostSoft }}
                      >
                        {profileDraft.photoUrl ? (
                          <img
                            src={profileDraft.photoUrl}
                            alt="Prévia da foto"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-[#9CA3AF]">
                            Sem foto
                          </div>
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition hover:bg-slate-50 cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            {uploadingPhoto ? 'Processando...' : 'Enviar foto'}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handlePhotoUpload}
                            />
                          </label>
                          {profileDraft.photoUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setProfileDraft({ ...profileDraft, photoUrl: '' })
                              }
                              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              Remover foto
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={
                            profileDraft.photoUrl.startsWith('data:')
                              ? ''
                              : profileDraft.photoUrl
                          }
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              photoUrl: e.target.value,
                            })
                          }
                          placeholder="Ou cole a URL de uma foto (https://...)"
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-xs text-[#1F2937]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Nome na aba (curto)
                        </label>
                        <input
                          type="text"
                          value={profileDraft.tabLabel}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              tabLabel: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Nome completo exibido
                        </label>
                        <input
                          type="text"
                          value={profileDraft.displayName}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              displayName: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Título da mensagem
                        </label>
                        <input
                          type="text"
                          value={profileDraft.greetingTitle}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              greetingTitle: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Texto de boas-vindas
                        </label>
                        <textarea
                          rows={4}
                          value={profileDraft.message}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              message: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Pix Editor */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 space-y-3">
                    <h3 className="font-display text-base font-semibold text-[#1F2937]">
                      Presente via Pix
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Chave Pix
                        </label>
                        <input
                          type="text"
                          value={profileDraft.pix.key}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              pix: { ...profileDraft.pix, key: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Tipo de chave
                        </label>
                        <input
                          type="text"
                          value={profileDraft.pix.keyType}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              pix: { ...profileDraft.pix, keyType: e.target.value },
                            })
                          }
                          placeholder="CPF, E-mail, Celular ou Aleatória"
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Titular da conta
                        </label>
                        <input
                          type="text"
                          value={profileDraft.pix.holderName}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              pix: { ...profileDraft.pix, holderName: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Banco (opcional)
                        </label>
                        <input
                          type="text"
                          value={profileDraft.pix.bank || ''}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              pix: { ...profileDraft.pix, bank: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          PIN deste painel (mín. 4 dígitos)
                        </label>
                        <input
                          type="text"
                          value={profileDraft.hostPin}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              hostPin: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Texto curto no card do Pix
                        </label>
                        <input
                          type="text"
                          value={profileDraft.pix.message || ''}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              pix: { ...profileDraft.pix, message: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm cursor-pointer"
                      style={{ backgroundColor: hostAccent }}
                    >
                      <Check className="h-4 w-4" />
                      Salvar Alterações
                    </button>
                  </div>
                </form>
              )}

              {/* --- GIFTS TAB --- */}
              {section === 'gifts' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-[#4B5563]">
                      {activeProfile.gifts.length}{' '}
                      {activeProfile.gifts.length === 1
                        ? 'item cadastrado'
                        : 'itens cadastrados'}
                    </p>
                    <button
                      type="button"
                      onClick={openNewGiftForm}
                      className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs cursor-pointer"
                      style={{ backgroundColor: hostAccent }}
                    >
                      <Plus className="h-4 w-4" />
                      Novo Presente
                    </button>
                  </div>

                  {showGiftForm && (
                    <form
                      onSubmit={handleSaveGift}
                      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3"
                    >
                      <h3 className="font-display text-base font-semibold text-[#1F2937]">
                        {editingGiftId ? 'Editar Presente' : 'Adicionar Presente'}
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-medium text-[#374151]">
                            Nome do item *
                          </label>
                          <input
                            type="text"
                            required
                            value={giftDraft.name}
                            onChange={(e) =>
                              setGiftDraft({ ...giftDraft, name: e.target.value })
                            }
                            placeholder="Ex: Cafeteira Prensa Francesa"
                            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-[#374151]">
                            Faixa de preço (opcional)
                          </label>
                          <input
                            type="text"
                            value={giftDraft.priceRange || ''}
                            onChange={(e) =>
                              setGiftDraft({
                                ...giftDraft,
                                priceRange: e.target.value,
                              })
                            }
                            placeholder="Ex: R$ 80 – R$ 130"
                            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-medium text-[#374151]">
                            Descrição / detalhes (opcional)
                          </label>
                          <input
                            type="text"
                            value={giftDraft.description || ''}
                            onChange={(e) =>
                              setGiftDraft({
                                ...giftDraft,
                                description: e.target.value,
                              })
                            }
                            placeholder="Cor preferida, tamanho, modelo..."
                            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-medium text-[#374151]">
                            Link da loja / sugestão (opcional)
                          </label>
                          <input
                            type="text"
                            value={giftDraft.storeUrl || ''}
                            onChange={(e) =>
                              setGiftDraft({ ...giftDraft, storeUrl: e.target.value })
                            }
                            placeholder="https://..."
                            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-medium text-[#374151]">
                            Foto do presente (opcional)
                          </label>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#374151] cursor-pointer hover:bg-slate-50">
                              <Upload className="h-3.5 w-3.5" />
                              {uploadingGiftImg ? 'Enviando...' : 'Subir imagem'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleGiftImageUpload}
                              />
                            </label>
                            <input
                              type="text"
                              value={
                                giftDraft.imageUrl?.startsWith('data:')
                                  ? ''
                                  : giftDraft.imageUrl || ''
                              }
                              onChange={(e) =>
                                setGiftDraft({
                                  ...giftDraft,
                                  imageUrl: e.target.value,
                                })
                              }
                              placeholder="Ou cole a URL da imagem"
                              className="flex-1 rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-xs"
                            />
                            {giftDraft.imageUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setGiftDraft({ ...giftDraft, imageUrl: '' })
                                }
                                className="text-xs font-medium text-red-600 cursor-pointer"
                              >
                                Limpar
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setShowGiftForm(false);
                            setEditingGiftId(null);
                          }}
                          className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-[#4B5563] cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                          style={{ backgroundColor: hostAccent }}
                        >
                          {editingGiftId ? 'Atualizar Item' : 'Adicionar Item'}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {activeProfile.gifts.map((gift) => (
                      <div
                        key={gift.id}
                        className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {gift.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            {gift.description || gift.priceRange || 'Sugestão livre'}
                            {gift.description && gift.priceRange ? ` • ${gift.priceRange}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditGiftForm(gift)}
                            aria-label={`Editar ${gift.name}`}
                            className="rounded-lg p-2 text-[#4B5563] hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteGift(gift)}
                            aria-label={`Excluir ${gift.name}`}
                            className="rounded-lg p-2 text-[#9CA3AF] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- GLOBAL EVENT TAB --- */}
              {section === 'event' && eventDraft && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleSaveEvent}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 space-y-3.5"
                  >
                    <h3 className="font-display text-base font-semibold text-[#1F2937]">
                      Dados Gerais da Festa (comum aos dois)
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Título comemorativo
                        </label>
                        <input
                          type="text"
                          value={eventDraft.title}
                          onChange={(e) =>
                            setEventDraft({ ...eventDraft, title: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Subtítulo
                        </label>
                        <input
                          type="text"
                          value={eventDraft.subtitle}
                          onChange={(e) =>
                            setEventDraft({ ...eventDraft, subtitle: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Data e horário
                        </label>
                        <input
                          type="datetime-local"
                          value={eventDraft.dateTimeIso}
                          onChange={(e) =>
                            setEventDraft({
                              ...eventDraft,
                              dateTimeIso: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Local (nome)
                        </label>
                        <input
                          type="text"
                          value={eventDraft.venueName}
                          onChange={(e) =>
                            setEventDraft({
                              ...eventDraft,
                              venueName: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Endereço completo
                        </label>
                        <input
                          type="text"
                          value={eventDraft.address}
                          onChange={(e) =>
                            setEventDraft({ ...eventDraft, address: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Ponto de referência (opcional)
                        </label>
                        <input
                          type="text"
                          value={eventDraft.reference || ''}
                          onChange={(e) =>
                            setEventDraft({ ...eventDraft, reference: e.target.value })
                          }
                          placeholder="Ex: Em frente ao Terminal 4"
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Link Google Maps (opcional)
                        </label>
                        <input
                          type="text"
                          value={eventDraft.googleMapsUrl}
                          onChange={(e) =>
                            setEventDraft({
                              ...eventDraft,
                              googleMapsUrl: e.target.value,
                            })
                          }
                          placeholder="Automático pelo endereço se vazio"
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#374151]">
                          Link Waze (opcional)
                        </label>
                        <input
                          type="text"
                          value={eventDraft.wazeUrl}
                          onChange={(e) =>
                            setEventDraft({ ...eventDraft, wazeUrl: e.target.value })
                          }
                          placeholder="Automático pelo endereço se vazio"
                          className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm"
                        />
                      </div>

                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm cursor-pointer"
                        style={{ backgroundColor: hostAccent }}
                      >
                        <Check className="h-4 w-4" />
                        Salvar Dados do Evento
                      </button>
                    </div>
                  </form>

                  {/* Backup & Reset */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                    <h3 className="text-sm font-semibold text-[#1F2937]">
                      Backup e Manutenção
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                      {storageMode === 'firebase'
                        ? 'Todas as alterações já estão sincronizadas em tempo real com o Firebase Firestore.'
                        : 'No momento os dados ficam salvos neste navegador. Para sincronizar em tempo real entre convidados, configure o arquivo .env com suas chaves do Firebase (veja o README.md).'}
                    </p>
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleExportJsonBackup}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] hover:bg-slate-50 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Baixar backup JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              'Restaurar todos os dados para o modelo inicial de demonstração?'
                            )
                          ) {
                            onResetDemo();
                            setProfileDraft(null);
                            setEventDraft(null);
                            setAuthenticatedHost(null);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restaurar dados iniciais
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
