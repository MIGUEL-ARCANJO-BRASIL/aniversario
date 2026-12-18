export type CelebrantId = 'tia' | 'miguel';

export interface EventInfo {
  title: string;
  subtitle: string;
  dateTimeIso: string; // Local ISO string e.g. "2027-01-23T19:00"
  venueName: string;
  address: string;
  reference?: string;
  googleMapsUrl: string;
  wazeUrl: string;
  dressCode?: string;
}

export interface GiftItem {
  id: string;
  name: string;
  description?: string;
  priceRange?: string;
  imageUrl?: string;
  storeUrl?: string;
}

export interface RsvpEntry {
  id: string;
  name: string;
  phone?: string;
  companions: number;
  note?: string;
  confirmedAt: string;
}

export interface PixInfo {
  key: string;
  keyType: string;
  holderName: string;
  bank?: string;
  message?: string;
}

export interface CelebrantProfile {
  id: CelebrantId;
  tabLabel: string;
  displayName: string;
  roleTag: string;
  greetingTitle: string;
  message: string;
  photoUrl: string;
  pix: PixInfo;
  hostPin: string;
  gifts: GiftItem[];
  rsvps: RsvpEntry[];
}

export interface AppData {
  event: EventInfo;
  celebrants: Record<CelebrantId, CelebrantProfile>;
  updatedAt: string;
}

export type StorageMode = 'local' | 'firebase';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'error';
}
