/**
 * Fixed, static, source-controlled Quranic verse shared across Weddinc invitations.
 *
 * Verified source (2026-12-11):
 * - Verse key: 30:21 (QS. Ar-Rum (30):21)
 * - Arabic script: Uthmani Mushaf (`text_uthmani`) via Quran.com API v4
 *   https://api.quran.com/api/v4/verses/by_key/30:21?fields=text_uthmani&translations=33
 * - Indonesian translation: Kementerian Agama RI (Kemenag RI), resource_id 33
 */
export const SHARED_QURAN_VERSE = {
  reference: "QS. Ar-Rum (30):21",
  arabic:
    "وَمِنْ ءَايَـٰتِهِۦٓ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَٰجًا لِّتَسْكُنُوٓا۟ إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِى ذَٰلِكَ لَـَٔايَـٰتٍ لِّقَوْمٍ يَتَفَكَّرُونَ",
  translationId:
    "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan diantaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.",
  translationSource: "Kemenag RI",
} as const;
