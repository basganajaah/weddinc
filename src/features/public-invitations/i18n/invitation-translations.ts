import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";

export type InvitationTranslations = {
  locale: string;
  opening: {
    cta: string;
    openingCta: string;
    dear: string;
    preparedFor: string;
    cordiallyInviting: string;
    togetherWithFamilies: string;
    subtitleModern: string;
    subtitleClassic: string;
    subtitleBotanical: string;
    subtitleTerracotta: string;
    subtitleMidnight: string;
    subtitleGeneric: string;
    envelopeAriaLabel: string;
  };
  couple: {
    heading: string;
    groomRole: string;
    brideRole: string;
    sonOf: string;
    daughterOf: string;
    profileLink: string;
    groomProfileLink: string;
    brideProfileLink: string;
  };
  events: {
    dateHeading: string;
    landingHeading: string;
    countdownHeading: string;
    countdownPending: string;
    countdownStarted: string;
    countdownAriaLabel: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    unavailable: string;
    addToGoogleCalendar: string;
    downloadCalendarFile: string;
    calendarActionsLabel: string;
    calendarDescriptionPrefix: string;
    types: {
      ceremony: string;
      reception: string;
      other: string;
    };
  };
  venue: {
    heading: string;
    openMap: string;
    openInMaps: string;
    unavailable: string;
  };
  music: {
    heading: string;
    play: string;
    pause: string;
    playingShort: string;
    musicShort: string;
    tapToPlay: string;
    playbackError: string;
    unavailable: string;
  };
  rsvp: {
    heading: string;
    landingHeading: string;
    forGuestPrefix: string;
    attendingGuestsLabel: string;
    responseLabel: string;
    chooseResponse: string;
    attending: string;
    notAttending: string;
    uncertain: string;
    attendeeCountAttending: string;
    attendeeCountUncertain: string;
    submit: string;
    submitting: string;
    personalizedOnly: string;
    unavailable: string;
    previewGuidance: string;
  };
  gallery: {
    heading: string;
    landingHeading: string;
    swipeHint: string;
    unavailable: string;
  };
  wishes: {
    heading: string;
    landingHeading: string;
    formHeading: string;
    nameLabel: string;
    messageLabel: string;
    submit: string;
    submitting: string;
    moderationHint: string;
    empty: string;
    unavailable: string;
    previous: string;
    next: string;
    previewGuidance: string;
  };
  gift: {
    heading: string;
    accountHolderLabel: string;
    copyButton: string;
    copiedButton: string;
    unavailable: string;
  };
  common: {
    loadingInvitation: string;
    dateUnavailable: string;
    scrollToExplore: string;
  };
};

const TRANSLATIONS: Readonly<
  Record<InvitationLanguage, InvitationTranslations>
> = {
  en: {
    locale: "en-US",
    opening: {
      cta: "Open Invitation",
      openingCta: "Opening...",
      dear: "Dear",
      preparedFor: "Prepared for",
      cordiallyInviting: "Cordially inviting",
      togetherWithFamilies: "Together with their families",
      subtitleModern:
        "Together with their families, invite you to celebrate their wedding day.",
      subtitleClassic:
        "Request the honor of your presence at the celebration of their marriage.",
      subtitleBotanical:
        "Join us in celebrating love, laughter, and the beginning of forever.",
      subtitleTerracotta:
        "With warm hearts and their families, they invite you to an evening of love beneath a Mediterranean sky.",
      subtitleMidnight:
        "Request the pleasure of your company for an evening celebration written in starlight and gold.",
      subtitleGeneric:
        "Together with their families, invite you to celebrate their special day.",
      envelopeAriaLabel: "Open wedding invitation envelope",
    },
    couple: {
      heading: "The Couple",
      groomRole: "The Groom",
      brideRole: "The Bride",
      sonOf: "Son of",
      daughterOf: "Daughter of",
      profileLink: "Profile",
      groomProfileLink: "Groom's profile",
      brideProfileLink: "Bride's profile",
    },
    events: {
      dateHeading: "Wedding Date",
      landingHeading: "Wedding events",
      countdownHeading: "Until We Celebrate",
      countdownPending: "Countdown will appear shortly.",
      countdownStarted: "This celebration has started.",
      countdownAriaLabel: "Time remaining until the wedding",
      days: "Days",
      hours: "Hours",
      minutes: "Minutes",
      seconds: "Seconds",
      unavailable: "Wedding date details will be shared soon.",
      addToGoogleCalendar: "Add to Google Calendar",
      downloadCalendarFile: "Download Calendar File",
      calendarActionsLabel: "Save event to calendar",
      calendarDescriptionPrefix: "Wedding celebration of",
      types: {
        ceremony: "Ceremony",
        reception: "Reception",
        other: "Event",
      },
    },
    venue: {
      heading: "Wedding Venue",
      openMap: "Open Map",
      openInMaps: "Open in Maps",
      unavailable: "Venue details will be shared soon.",
    },
    music: {
      heading: "Wedding Soundtrack",
      play: "Play Music",
      pause: "Pause Music",
      playingShort: "Playing",
      musicShort: "Music",
      tapToPlay: "Tap to play music",
      playbackError: "Audio playback could not start. Tap play again to retry.",
      unavailable:
        "Background music details are not available for this invitation.",
    },
    rsvp: {
      heading: "Confirm Attendance",
      landingHeading: "RSVP",
      forGuestPrefix: "RSVP for",
      attendingGuestsLabel: "Attending guests",
      responseLabel: "Your response",
      chooseResponse: "Choose your response",
      attending: "Attending",
      notAttending: "Not attending",
      uncertain: "Not sure yet",
      attendeeCountAttending: "Number of attendees",
      attendeeCountUncertain: "Possible number of attendees",
      submit: "Save RSVP",
      submitting: "Saving response...",
      personalizedOnly:
        "RSVP is available through your personalized invitation link.",
      unavailable: "RSVP is currently unavailable for this invitation.",
      previewGuidance:
        "RSVP preview only. Guest RSVP submissions are disabled in Admin Preview.",
    },
    gallery: {
      heading: "Captured Moments",
      landingHeading: "Photo gallery",
      swipeHint: "Swipe or tap to view",
      unavailable: "Gallery photos will be shared soon.",
    },
    wishes: {
      heading: "Warm Wishes",
      landingHeading: "Wishes",
      formHeading: "Share a wish",
      nameLabel: "Your name",
      messageLabel: "Your wish",
      submit: "Submit wish",
      submitting: "Submitting wish...",
      moderationHint:
        "Wishes are reviewed before they appear on the invitation.",
      empty: "Be the first to share a wish for the couple.",
      unavailable: "Wishes are currently unavailable for this invitation.",
      previous: "Previous",
      next: "Next",
      previewGuidance:
        "Wishes preview only. Wish submissions are disabled in Admin Preview.",
    },
    gift: {
      heading: "A Thoughtful Gift",
      accountHolderLabel: "ACCOUNT HOLDER",
      copyButton: "Copy account number",
      copiedButton: "Account number copied",
      unavailable: "Gift information is not available for this invitation.",
    },
    common: {
      loadingInvitation: "Loading invitation...",
      dateUnavailable: "Date unavailable",
      scrollToExplore: "Scroll to explore",
    },
  },
  id: {
    locale: "id-ID",
    opening: {
      cta: "Buka Undangan",
      openingCta: "Membuka...",
      dear: "Kepada Yth.",
      preparedFor: "Kepada Yth.",
      cordiallyInviting: "Mengundang dengan hormat",
      togetherWithFamilies: "Bersama keluarga besar",
      subtitleModern:
        "Bersama kedua keluarga, mengundang Anda untuk merayakan hari bahagia kami.",
      subtitleClassic:
        "Dengan memohon rahmat dan ridho-Nya, kami mengundang kehadiran Anda pada hari pernikahan kami.",
      subtitleBotanical:
        "Bergabunglah bersama kami merayakan cinta, kebahagiaan, dan awal babak baru.",
      subtitleTerracotta:
        "Bersama keluarga, mengundang Anda merayakan cinta di bawah hangatnya langit Mediterania.",
      subtitleMidnight:
        "Dengan hormat, kami mengundang Anda pada malam perayaan yang diterangi bintang dan keemasan.",
      subtitleGeneric:
        "Bersama keluarga, mengundang Anda untuk menghadiri hari istimewa kami.",
      envelopeAriaLabel: "Buka amplop undangan pernikahan",
    },
    couple: {
      heading: "Mempelai",
      groomRole: "Mempelai Pria",
      brideRole: "Mempelai Wanita",
      sonOf: "Putra dari",
      daughterOf: "Putri dari",
      profileLink: "Profil",
      groomProfileLink: "Profil Mempelai Pria",
      brideProfileLink: "Profil Mempelai Wanita",
    },
    events: {
      dateHeading: "Hari Bahagia",
      landingHeading: "Rangkaian Acara",
      countdownHeading: "Menuju Hari Bahagia",
      countdownPending: "Hitung mundur akan segera tampil.",
      countdownStarted: "Acara telah dimulai.",
      countdownAriaLabel: "Waktu tersisa menuju hari pernikahan",
      days: "Hari",
      hours: "Jam",
      minutes: "Menit",
      seconds: "Detik",
      unavailable: "Detail tanggal acara akan segera dibagikan.",
      addToGoogleCalendar: "Simpan ke Google Calendar",
      downloadCalendarFile: "Unduh File Kalender",
      calendarActionsLabel: "Simpan acara ke kalender",
      calendarDescriptionPrefix: "Perayaan pernikahan",
      types: {
        ceremony: "Akad / Pemberkatan",
        reception: "Resepsi",
        other: "Acara",
      },
    },
    venue: {
      heading: "Lokasi Acara",
      openMap: "Buka Peta",
      openInMaps: "Buka di Google Maps",
      unavailable: "Detail lokasi acara akan segera dibagikan.",
    },
    music: {
      heading: "Lagu Pernikahan",
      play: "Putar Musik",
      pause: "Jeda Musik",
      playingShort: "Diputar",
      musicShort: "Musik",
      tapToPlay: "Ketuk untuk memutar musik",
      playbackError: "Audio gagal diputar. Ketuk putar kembali untuk mencoba.",
      unavailable: "Informasi musik latar belum tersedia untuk undangan ini.",
    },
    rsvp: {
      heading: "Konfirmasi Kehadiran",
      landingHeading: "Konfirmasi Kehadiran",
      forGuestPrefix: "Konfirmasi untuk",
      attendingGuestsLabel: "Tamu hadir",
      responseLabel: "Status kehadiran",
      chooseResponse: "Pilih status kehadiran",
      attending: "Hadir",
      notAttending: "Tidak hadir",
      uncertain: "Belum pasti",
      attendeeCountAttending: "Jumlah tamu yang hadir",
      attendeeCountUncertain: "Perkiraan jumlah tamu",
      submit: "Simpan Konfirmasi",
      submitting: "Menyimpan...",
      personalizedOnly:
        "Konfirmasi kehadiran tersedia melalui tautan undangan personal Anda.",
      unavailable: "RSVP belum tersedia untuk undangan ini.",
      previewGuidance:
        "Mode pratinjau RSVP. Pengiriman RSVP dinonaktifkan di Pratinjau Admin.",
    },
    gallery: {
      heading: "Momen Berharga",
      landingHeading: "Galeri Foto",
      swipeHint: "Geser atau ketuk untuk melihat",
      unavailable: "Foto galeri akan segera dibagikan.",
    },
    wishes: {
      heading: "Ucapan & Doa",
      landingHeading: "Ucapan & Doa",
      formHeading: "Kirim Ucapan",
      nameLabel: "Nama Anda",
      messageLabel: "Ucapan Anda",
      submit: "Kirim Ucapan",
      submitting: "Mengirim ucapan...",
      moderationHint:
        "Ucapan akan ditinjau terlebih dahulu sebelum ditampilkan di undangan.",
      empty: "Jadilah yang pertama memberikan ucapan untuk kedua mempelai.",
      unavailable: "Ucapan belum tersedia untuk undangan ini.",
      previous: "Sebelumnya",
      next: "Berikutnya",
      previewGuidance:
        "Mode pratinjau ucapan. Pengiriman ucapan dinonaktifkan di Pratinjau Admin.",
    },
    gift: {
      heading: "Tanda Kasih",
      accountHolderLabel: "ATAS NAMA",
      copyButton: "Salin nomor rekening",
      copiedButton: "Nomor rekening disalin",
      unavailable: "Informasi tanda kasih belum tersedia untuk undangan ini.",
    },
    common: {
      loadingInvitation: "Memuat undangan...",
      dateUnavailable: "Tanggal tidak tersedia",
      scrollToExplore: "Gulir ke bawah",
    },
  },
};

export function resolveInvitationLanguage(
  value: unknown,
): InvitationLanguage {
  return value === "id" ? "id" : "en";
}

export function getInvitationTranslations(
  language?: InvitationLanguage | string | null,
): InvitationTranslations {
  return TRANSLATIONS[resolveInvitationLanguage(language)];
}
