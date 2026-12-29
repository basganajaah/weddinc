import type { AppLocale } from "@/lib/i18n/locale";

export type AdminTranslations = {
  common: {
    backToDashboard: string;
    backToInvitation: string;
    save: string;
    saving: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    preview: string;
    guests: string;
    events: string;
    media: string;
    rsvps: string;
    wishes: string;
    couple: string;
    settings: string;
    theme: string;
    status: {
      all: string;
      draft: string;
      published: string;
      archived: string;
    };
    rsvpStatus: {
      attending: string;
      not_attending: string;
      uncertain: string;
    };
  };
  header: {
    homeAria: string;
    appearance: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    signOut: string;
    signingOut: string;
  };
  login: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailRequired: string;
    emailInvalid: string;
    passwordLabel: string;
    passwordRequired: string;
    showPassword: string;
    hidePassword: string;
    signIn: string;
    signingIn: string;
  };
  dashboard: {
    welcomeBack: (name: string) => string;
    title: string;
    subtitle: string;
    newInvitation: string;
    noticeCreated: string;
    noticeUpdated: string;
    statsError: string;
    overviewTitle: string;
    totalInvitations: string;
    publishedInvitations: string;
    totalGuests: string;
    invitationsSent: string;
    invitationsSentDesc: string;
    rsvpResponses: string;
    rsvpBreakdownTitle: string;
    invitationsError: string;
  };
  invitationList: {
    emptyTitle: string;
    emptyBody: string;
    emptyCta: string;
    searchLabel: string;
    searchPlaceholder: string;
    filterStatusLabel: string;
    noMatchTitle: string;
    noMatchBody: string;
    clearFilters: string;
    count: (n: number) => string;
    created: string;
  };
  subpages: {
    newInvitationTitle: string;
    newInvitationSubtitle: string;
    editInvitationTitle: string;
    editInvitationSubtitle: string;
    eventsTitle: string;
    eventsSubtitle: string;
    addEvent: string;
    newEventTitle: string;
    editEventTitle: string;
    guestsTitle: string;
    guestsSubtitle: string;
    addGuest: string;
    newGuestTitle: string;
    editGuestTitle: string;
    mediaTitle: string;
    mediaSubtitle: string;
    previewTitle: string;
    previewSubtitle: string;
    rsvpsTitle: string;
    rsvpsSubtitle: string;
    wishesTitle: string;
    wishesSubtitle: string;
    desktopPreview: string;
    mobilePreview: string;
    openPublicLink: string;
  };
};

const ADMIN_EN: AdminTranslations = {
  common: {
    backToDashboard: "Back to dashboard",
    backToInvitation: "Back to invitation",
    save: "Save changes",
    saving: "Saving...",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    preview: "Preview",
    guests: "Guests",
    events: "Events",
    media: "Media",
    rsvps: "RSVPs",
    wishes: "Wishes",
    couple: "Couple",
    settings: "Settings",
    theme: "Theme",
    status: {
      all: "All statuses",
      draft: "Draft",
      published: "Published",
      archived: "Archived",
    },
    rsvpStatus: {
      attending: "Attending",
      not_attending: "Not attending",
      uncertain: "Uncertain",
    },
  },
  header: {
    homeAria: "Weddinc admin home",
    appearance: "Appearance",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    signOut: "Sign out",
    signingOut: "Signing out...",
  },
  login: {
    title: "Admin sign in",
    subtitle: "Sign in to your Weddinc workspace to continue.",
    emailLabel: "Email address",
    emailRequired: "Email is required.",
    emailInvalid: "Please enter a valid email address.",
    passwordLabel: "Password",
    passwordRequired: "Password is required.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    signIn: "Sign in",
    signingIn: "Signing in...",
  },
  dashboard: {
    welcomeBack: (name) => `Welcome back, ${name}`,
    title: "Invitations",
    subtitle: "Create and manage wedding invitations for your couples.",
    newInvitation: "New invitation",
    noticeCreated: "Invitation created.",
    noticeUpdated: "Invitation updated.",
    statsError: "Dashboard statistics could not be loaded. Please try again.",
    overviewTitle: "Dashboard overview",
    totalInvitations: "Total Invitations",
    publishedInvitations: "Published Invitations",
    totalGuests: "Total Guests",
    invitationsSent: "Invitations Sent",
    invitationsSentDesc: "Guests manually marked as sent",
    rsvpResponses: "RSVP Responses",
    rsvpBreakdownTitle: "RSVP Breakdown",
    invitationsError: "Invitations could not be loaded. Please try again.",
  },
  invitationList: {
    emptyTitle: "No invitations yet",
    emptyBody:
      "Create a draft to get started. Couple details can be added later.",
    emptyCta: "Create your first invitation",
    searchLabel: "Search invitations",
    searchPlaceholder: "Search by title or slug",
    filterStatusLabel: "Filter by status",
    noMatchTitle: "No matching invitations",
    noMatchBody: "Try a different search or status filter.",
    clearFilters: "Clear filters",
    count: (n) => `${n} ${n === 1 ? "invitation" : "invitations"}`,
    created: "Created",
  },
  subpages: {
    newInvitationTitle: "New invitation",
    newInvitationSubtitle:
      "Create a wedding invitation draft, then add couple details, events, media, and guests.",
    editInvitationTitle: "Edit invitation",
    editInvitationSubtitle:
      "Manage invitation details, couple information, theme, settings, and publication status.",
    eventsTitle: "Wedding events",
    eventsSubtitle:
      "Manage ceremony, reception, schedules, venues, and map links.",
    addEvent: "Add event",
    newEventTitle: "New event",
    editEventTitle: "Edit event",
    guestsTitle: "Guest list",
    guestsSubtitle:
      "Manage guests, import CSV lists, and share personalized invitation links.",
    addGuest: "Add guest",
    newGuestTitle: "New guest",
    editGuestTitle: "Edit guest",
    mediaTitle: "Photos & media",
    mediaSubtitle: "Manage couple profile photos and invitation gallery images.",
    previewTitle: "Invitation preview",
    previewSubtitle:
      "Inspect how your invitation appears on desktop and mobile before publishing.",
    rsvpsTitle: "RSVP responses",
    rsvpsSubtitle: "Review guest attendance confirmations and guest counts.",
    wishesTitle: "Guest wishes",
    wishesSubtitle: "Review, approve, or reject submitted guest wishes.",
    desktopPreview: "Desktop Preview",
    mobilePreview: "Mobile Preview",
    openPublicLink: "Open public invitation",
  },
};

const ADMIN_ID: AdminTranslations = {
  common: {
    backToDashboard: "Kembali ke dasbor",
    backToInvitation: "Kembali ke undangan",
    save: "Simpan perubahan",
    saving: "Menyimpan...",
    cancel: "Batal",
    delete: "Hapus",
    edit: "Edit",
    create: "Buat",
    preview: "Pratinjau",
    guests: "Tamu",
    events: "Acara",
    media: "Media",
    rsvps: "RSVP",
    wishes: "Ucapan",
    couple: "Mempelai",
    settings: "Pengaturan",
    theme: "Tema",
    status: {
      all: "Semua status",
      draft: "Draf",
      published: "Terbit",
      archived: "Arsip",
    },
    rsvpStatus: {
      attending: "Hadir",
      not_attending: "Tidak hadir",
      uncertain: "Masih ragu",
    },
  },
  header: {
    homeAria: "Beranda admin Weddinc",
    appearance: "Tampilan",
    themeLight: "Terang",
    themeDark: "Gelap",
    themeSystem: "Sistem",
    signOut: "Keluar",
    signingOut: "Keluar...",
  },
  login: {
    title: "Masuk admin",
    subtitle: "Masuk ke ruang kerja Weddinc Anda untuk melanjutkan.",
    emailLabel: "Alamat email",
    emailRequired: "Email wajib diisi.",
    emailInvalid: "Masukkan alamat email yang valid.",
    passwordLabel: "Kata sandi",
    passwordRequired: "Kata sandi wajib diisi.",
    showPassword: "Tampilkan kata sandi",
    hidePassword: "Sembunyikan kata sandi",
    signIn: "Masuk",
    signingIn: "Masuk...",
  },
  dashboard: {
    welcomeBack: (name) => `Selamat datang kembali, ${name}`,
    title: "Undangan",
    subtitle: "Buat dan kelola undangan pernikahan untuk setiap pasangan.",
    newInvitation: "Undangan baru",
    noticeCreated: "Undangan berhasil dibuat.",
    noticeUpdated: "Undangan berhasil diperbarui.",
    statsError: "Statistik dasbor gagal dimuat. Silakan coba lagi.",
    overviewTitle: "Ringkasan dasbor",
    totalInvitations: "Total Undangan",
    publishedInvitations: "Undangan Terbit",
    totalGuests: "Total Tamu",
    invitationsSent: "Undangan Terkirim",
    invitationsSentDesc: "Tamu yang ditandai terkirim secara manual",
    rsvpResponses: "Respons RSVP",
    rsvpBreakdownTitle: "Rincian RSVP",
    invitationsError: "Daftar undangan gagal dimuat. Silakan coba lagi.",
  },
  invitationList: {
    emptyTitle: "Belum ada undangan",
    emptyBody:
      "Buat draf undangan untuk memulai. Detail mempelai dapat ditambahkan nanti.",
    emptyCta: "Buat undangan pertama",
    searchLabel: "Cari undangan",
    searchPlaceholder: "Cari berdasarkan judul atau slug",
    filterStatusLabel: "Filter status",
    noMatchTitle: "Tidak ada undangan yang cocok",
    noMatchBody: "Coba kata kunci pencarian atau filter status lain.",
    clearFilters: "Hapus filter",
    count: (n) => `${n} undangan`,
    created: "Dibuat",
  },
  subpages: {
    newInvitationTitle: "Undangan baru",
    newInvitationSubtitle:
      "Buat draf undangan pernikahan, lalu lengkapi data mempelai, acara, media, dan tamu.",
    editInvitationTitle: "Edit undangan",
    editInvitationSubtitle:
      "Kelola detail undangan, data mempelai, tema, pengaturan, dan status publikasi.",
    eventsTitle: "Rangkaian acara",
    eventsSubtitle:
      "Kelola akad, resepsi, jadwal, lokasi acara, dan tautan peta.",
    addEvent: "Tambah acara",
    newEventTitle: "Acara baru",
    editEventTitle: "Edit acara",
    guestsTitle: "Daftar tamu",
    guestsSubtitle:
      "Kelola tamu, impor daftar CSV, dan bagikan tautan undangan personal.",
    addGuest: "Tambah tamu",
    newGuestTitle: "Tamu baru",
    editGuestTitle: "Edit tamu",
    mediaTitle: "Foto & media",
    mediaSubtitle: "Kelola foto profil mempelai dan galeri foto undangan.",
    previewTitle: "Pratinjau undangan",
    previewSubtitle:
      "Periksa tampilan undangan di desktop dan ponsel sebelum diterbitkan.",
    rsvpsTitle: "Respons RSVP",
    rsvpsSubtitle: "Tinjau konfirmasi kehadiran dan jumlah tamu.",
    wishesTitle: "Ucapan tamu",
    wishesSubtitle: "Tinjau, setujui, atau tolak ucapan yang dikirim tamu.",
    desktopPreview: "Pratinjau Desktop",
    mobilePreview: "Pratinjau Ponsel",
    openPublicLink: "Buka undangan publik",
  },
};

export function getAdminTranslations(locale: AppLocale): AdminTranslations {
  return locale === "en" ? ADMIN_EN : ADMIN_ID;
}
