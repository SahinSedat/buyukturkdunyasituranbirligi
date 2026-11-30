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
  tiktok?: string;
  telegram?: string;
  whatsapp?: string;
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
  /** Kişinin tercihi: "Yazarlarımız" sayfasında görünsün mü (varsayılan: evet) */
  showOnSite?: boolean;
  /** Sistem: aktif ekip üyesi mi? Ekipten çıkarılınca / pasif yapılınca false olur */
  listed?: boolean;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverURL: string;
  /** Manşet YouTube videosu (isteğe bağlı) */
  videoURL?: string;
  videoCaption?: string;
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
  /** Resmi dernek adı (formlar, KVKK metinleri) */
  officialName: string;
  presidentName: string;
  entryFee: string;
  annualFee: string;
  duesText: string;
  donationText: string;
  bankAccounts: BankAccount[];
  /** Derneğimiz sayfasındaki Dernek Yönetimi listesi */
  board: BoardMember[];
  /** Sitede arka plan müziği çalsın mı? */
  musicEnabled: boolean;
  /** Arka plan müzik listesi (panelden yüklenir) */
  music: MusicTrack[];
  /** Aidat ve bağış toplama açık mı? Kapalıyken sitede aidat/bağış/IBAN hiçbir yerde görünmez. */
  paymentsEnabled: boolean;
  /** Admin'in yüklediği boş üyelik formu (PDF) — boşsa site kendi yazdırılabilir formunu kullanır */
  membershipFormURL: string;
  statuteURL: string;
}

/** Dernek yönetim kurulu üyesi (site hesaplarından bağımsız, panelden yönetilir) */
export interface BoardMember {
  name: string;
  title: string;
  photoURL: string;
}

/** siteUsers/{uid} — Google ile üye olan site üyesi */
export interface SiteUser {
  id: string;
  uid: string;
  email: string;
  name: string;
  photoURL: string;
  /** Admin engellerse yorum yapamaz */
  banned?: boolean;
  createdAt?: Timestamp;
}

/** articles/{id}/comments/{cid} */
export interface Comment {
  id: string;
  uid: string;
  name: string;
  photoURL: string;
  text: string;
  createdAt?: Timestamp;
}

export interface MusicTrack {
  title: string;
  url: string;
  /** Storage yolu (silmek için) */
  path?: string;
}

export interface BankAccount {
  bank: string;
  holder: string;
  iban: string;
  purpose: "aidat" | "bagis" | "genel";
}

/* ---------------- Dernek üyeliği ---------------- */

export type AssocStatus = "none" | "pending" | "approved" | "rejected" | "passive";

export interface MemberForm {
  tc: string;
  parents: string;
  birthPlaceDate: string;
  job: string;
  education: string;
  blood: string;
  homeAddress: string;
  workAddress: string;
}

/** members/{id} — site hesabı + dernek üyeliği (id = uid; admin'in eklediği kayıtlarda rastgele) */
export interface Member {
  id: string;
  uid: string | null;
  email: string;
  name: string;
  phone: string;
  status: AssocStatus;
  source: "online" | "admin";
  form?: MemberForm;
  photoPath?: string;
  signedFormPath?: string;
  memberNo?: number | null;
  decisionNo?: string;
  decisionDate?: string;
  adminNote?: string;
  verifyId?: string;
  consentAt?: Timestamp;
  appliedAt?: Timestamp | null;
  approvedAt?: Timestamp | null;
  createdAt?: Timestamp;
}

export const ASSOC_STATUS_LABEL: Record<AssocStatus, string> = {
  none: "Başvuru yok",
  pending: "Başvuru inceleniyor",
  approved: "Aktif üye",
  rejected: "Başvuru reddedildi",
  passive: "Pasif üye",
};

export const EMPTY_MEMBER_FORM: MemberForm = {
  tc: "", parents: "", birthPlaceDate: "", job: "", education: "", blood: "", homeAddress: "", workAddress: "",
};

/* ---------------- Ödemeler ---------------- */

export type PaymentStatus = "pending" | "approved" | "rejected";

export interface Payment {
  id: string;
  kind: "dues" | "donation";
  uid: string | null;
  name: string;
  email: string;
  phone: string;
  amount: number;
  period: string;
  note: string;
  filePath: string;
  fileName: string;
  status: PaymentStatus;
  adminNote?: string;
  createdAt?: Timestamp;
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: "İnceleniyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
};

/* ---------------- Anket ve sayfalar ---------------- */

export interface Poll {
  id: string;
  question: string;
  options: string[];
  active: boolean;
  showResults: boolean;
  createdAt?: Timestamp;
}

export interface SitePage {
  title: string;
  content: string;
  updatedAt?: Timestamp;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  officialName: "Türk İslam Dünyası Turan Kengeşi Sosyal Yardımlaşma ve Dayanışma Derneği",
  presidentName: "Adnan Şimşek",
  entryFee: "25 TL",
  annualFee: "25 TL",
  duesText: "Yıllık aidatınızı aşağıdaki hesaba açıklama kısmına adınızı ve üye numaranızı yazarak yatırabilir, dekontu bu sayfadan yükleyebilirsiniz.",
  donationText: "Derneğimizin kültür, eğitim ve sosyal yardımlaşma faaliyetlerine bağışlarınızla destek olabilirsiniz. Bağışınızı yaptıktan sonra dekontu yükleyerek bize iletebilirsiniz.",
  bankAccounts: [],
  paymentsEnabled: false,
  musicEnabled: true,
  music: [],
  board: [],
  membershipFormURL: "",
  statuteURL: "",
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
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@..." },
  { key: "telegram", label: "Telegram", placeholder: "https://t.me/..." },
  { key: "whatsapp", label: "WhatsApp", placeholder: "https://wa.me/90..." },
];
