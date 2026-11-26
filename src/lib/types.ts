import type { Timestamp } from "firebase/firestore";

export type Role = "admin" | "editor";
export type ArticleStatus = "draft" | "pending" | "published" | "rejected";

export interface Social {
  web?: string;
  x?: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  youtube?: string;
}

/** users/{uid} — gizli hesap bilgisi (rol, aktiflik) */
export interface Account {
  role: Role;
  active: boolean;
  /** Onaysız doğrudan yayın yapabilen güvenilir editör */
  trusted: boolean;
  email: string;
  createdAt?: Timestamp;
}

/** profiles/{uid} — herkese açık yazar profili */
export interface Profile {
  name: string;
  title: string;
  bio: string;
  photoURL: string;
  social: Social;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverURL: string;
  content: string;
  category: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  publishAt: Timestamp | null;
  authorId: string;
  status: ArticleStatus;
  reviewNote?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EventItem {
  id: string;
  title: string;
  date: Timestamp;
  location: string;
  description: string;
  coverURL: string;
  published: boolean;
}

export interface MediaItem {
  id: string;
  url: string;
  path: string;
  name: string;
  uploadedBy: string;
  createdAt?: Timestamp;
}

export interface Invite {
  id: string;
  email: string;
  name: string;
  title: string;
  role: Role;
  used: boolean;
  createdAt?: Timestamp;
}

export interface HeroSlide {
  image: string;
  title: string;
  text: string;
  link: string;
}

/** Üyelik başvurusu ve iletişim mesajları (sadece admin okur) */
export interface InboxItem {
  id: string;
  kind: "membership" | "contact";
  name: string;
  email: string;
  phone: string;
  city: string;
  message: string;
  read: boolean;
  createdAt?: Timestamp;
}

export interface SiteSettings {
  /** Logonun yanında üst satır: "Büyük Türk Dünyası" */
  namePrefix: string;
  /** Ana ad: "Turan Kengeşi" */
  name: string;
  /** Alt satır: "Derneği" */
  nameSuffix: string;
  slogan: string;
  heroSlides: HeroSlide[];
  atlasImage: string;
  about: string;
  logoURL: string;
  email: string;
  phone: string;
  address: string;
  social: Social;
  categories: string[];
}

export const DEFAULT_SETTINGS: SiteSettings = {
  namePrefix: "Büyük Türk Dünyası",
  name: "Turan Kengeşi",
  nameSuffix: "Derneği",
  slogan: "Kökümüz Bir, Geleceğimiz Bir.",
  heroSlides: [],
  atlasImage: "/img/atlas.jpg",
  about: "",
  logoURL: "/logo.jpg",
  email: "",
  phone: "",
  address: "",
  social: {},
  categories: ["Türk Dünyası", "Kültür", "Tarih", "Dil ve Edebiyat", "Duyurular"],
};

export const STATUS_LABEL: Record<ArticleStatus, string> = {
  draft: "Taslak",
  pending: "Onay bekliyor",
  published: "Yayında",
  rejected: "Düzeltme istendi",
};

export const SOCIAL_FIELDS: { key: keyof Social; label: string; placeholder: string }[] = [
  { key: "web", label: "Web sitesi", placeholder: "https://..." },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/..." },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/..." },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/..." },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/..." },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/..." },
];
