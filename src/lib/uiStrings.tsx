"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

/**
 * App-chrome language (navigation, headers, buttons, empty states).
 * Separate from the lyrics language preference - a Devanagari reader may
 * still prefer English UI, and vice versa.
 */
export type UILanguage = "en" | "hi";

export const UI_LANGUAGE_STORAGE_KEY = "vandana-ui-lang";
const UI_LANGUAGE_EVENT = "vandana-ui-lang-change";

const EN = {
  // Navigation
  navHome: "Home",
  navUpdates: "Updates",
  navSetlist: "Setlist",
  navFavourites: "Favourites",
  navSaved: "Saved",
  navSettings: "Settings",

  // Home
  searchPlaceholder: "Search songs, lyrics...",
  searchAriaLabel: "Search songs, artists, and lyrics",
  filterAll: "All",
  sectionSongs: "Songs",
  sectionMoreResults: "More Results",
  recentlyViewed: "Recently viewed",
  showMoreSongs: "Show more songs",
  showMoreResults: "Show more results",
  searchingLyrics: "Searching inside lyrics…",
  searchingLyricsTitle: "Searching lyrics…",
  noMatchingSongs: "No matching songs",
  noSongsInFilter: "No songs in this filter",
  clearFilters: "Clear filters",
  libraryLabel: "Library",
  songsWord: "songs",
  songWord: "song",
  clear: "Clear",
  longPressHint: "Tip: hold any song to save it to favourites",
  dismissHint: "Dismiss tip",
  browseByLetter: "Browse by first letter",
  emptySearchDesc: 'Try a shorter lyric phrase, artist name, or clear filters for "{query}". Fuzzy search catches close spellings too.',
  emptyFilterDesc: "No songs are available for this filter yet.",
  emptyNoSongsTitle: "No songs yet.",
  emptyNoSongsDesc: "The bundled library did not return songs.",
  offlineLibrary: "Using offline library",

  // Song page
  back: "Back",
  present: "Present",
  linkCopied: "Link copied!",
  imageShared: "Image ready to share",
  shareLink: "Share link",
  shareImage: "Share as image",
  reportMistake: "Spotted a lyric mistake? Tell us",

  // Setlist
  setlistTitle: "Setlist",
  presentSetlist: "Present setlist",
  setlistEmptyTitle: "Build tonight's flow",
  setlistEmptyBody: "Add songs from the library, then present them in order during worship.",
  browseSongs: "Browse songs",
  moveUp: "Move up",
  moveDown: "Move down",
  clearSetlist: "Clear setlist",

  // Favourites
  favouritesTitle: "Favourites",
  favouritesEmptyTitle: "No favourites yet",
  favouritesEmptyBody: "Tap the heart beside any song to keep it ready for worship.",

  // Settings
  settingsTitle: "Settings",
  appearance: "Appearance",
  themeDark: "Dark",
  themeLight: "Light",
  themeAuto: "Auto",
  themeAutoHint: "Auto follows your device's light or dark setting.",
  appLanguage: "App Language",
  defaultLanguage: "Default Lyrics Language",
  lyricsFontSize: "Lyrics Font Size",
  lyricsFontSizeHint: "Default size for all songs",

  // Shared states
  tryAgain: "Try again",
  libraryLoadFailed: "Could not load your songs. Check your connection and try again.",
  undo: "Undo",
  setlistCleared: "Setlist cleared",
  savedBadge: "Saved",
  removedBadge: "Removed",
  addFavourite: "Add to favourites",
  removeFavourite: "Remove from favourites",
  addSetlist: "Add to setlist",
  removeSetlist: "Remove from setlist",
  addNamedFavourite: "Add {title} to favourites",
  removeNamedFavourite: "Remove {title} from favourites",
  addNamedSetlist: "Add {title} to setlist",
  removeNamedSetlist: "Remove {title} from setlist",
  offlineMode: "Offline mode",
  updateReady: "New version ready",
  updateNow: "Update",
  verseOfDay: "Verse of the Day",
  shareVerse: "Share verse as image",
  shareSong: "Share song",
  filterByChurch: "Filter by church",

  // Song details
  songDetails: "Song Details",
  artist: "Artist",
  ministry: "Ministry",
  languages: "Languages",
  tags: "Tags",
  lyricsLanguage: "Lyrics language",

  // Present mode
  exit: "Exit",
  textSize: "Text size",
  switchLanguage: "Switch lyrics language",
  startScroll: "Start auto-scroll",
  stopScroll: "Stop auto-scroll",
  scrollOn: "Auto-scroll on",
  scrollSpeed: "Scroll speed",
  blankScreen: "Blank screen",
  resumeLyrics: "Resume lyrics",
  previousSong: "Previous song in setlist",
  nextSong: "Next song in setlist",

  // Settings, continued
  sizeSmall: "Small text",
  sizeMedium: "Medium text",
  sizeLarge: "Large text",
  worshipPlanning: "Worship Planning",
  showSetlist: "Show Setlist",
  showSetlistHint: "Adds planning tools for worship leaders and teams.",
  about: "About",
  privacy: "Privacy",
  aboutMeaning: "वंदना means to worship, to praise",
  aboutBody: "A modern, minimal worship lyrics app for the Indian church. Hindi and Hinglish lyrics, with a presentation mode for worship leaders.",

  // Notifications
  notifications: "Notifications",
  pushTitle: "Push Notifications",
  pushHint: "Daily verse alerts",
  pushUnsupported: "Notifications are not supported in this browser.",
  pushChecking: "Checking",
  pushOn: "On",
  pushOff: "Off",
  pushBlocked: "Blocked",
  pushBlockedHelp: "Notifications are blocked. Enable them in browser or Android app settings.",
  pushOnDevice: "Notifications are on for this device.",
  pushOffDevice: "Notifications are off for this device.",
  pushNotSubscribed: "Permission is allowed, but this device is not subscribed yet.",
  pushNotEnabled: "Notifications were not enabled. Tap again when you are ready to allow them.",
  pushError: "Could not update notifications. Please try again.",
  pushTest: "Test",
  pushTestSent: "Test notification sent to this device.",

  // Updates
  updatesEmptyTitle: "No updates yet",
  updatesEmptyBody: "New songs and library changes will appear here after they are published.",
  totalSongs: "Total Songs",
  latestUpdate: "Latest Update",
  updateWord: "update",
  updatesWord: "updates",
};

export type UIStrings = typeof EN;

const HI: UIStrings = {
  navHome: "होम",
  navUpdates: "अपडेट्स",
  navSetlist: "सेटलिस्ट",
  navFavourites: "पसंदीदा",
  navSaved: "पसंदीदा",
  navSettings: "सेटिंग्स",

  searchPlaceholder: "गीत या बोल खोजें...",
  searchAriaLabel: "गीत, गायक और बोल खोजें",
  filterAll: "सभी",
  sectionSongs: "गीत",
  sectionMoreResults: "अन्य परिणाम",
  recentlyViewed: "हाल में देखे गए",
  showMoreSongs: "और गीत दिखाएं",
  showMoreResults: "और परिणाम दिखाएं",
  searchingLyrics: "बोल में खोज जारी है…",
  searchingLyricsTitle: "बोल में खोज रहे हैं…",
  noMatchingSongs: "कोई गीत नहीं मिला",
  noSongsInFilter: "इस फ़िल्टर में कोई गीत नहीं",
  clearFilters: "फ़िल्टर हटाएं",
  libraryLabel: "लाइब्रेरी",
  songsWord: "गीत",
  songWord: "गीत",
  clear: "हटाएं",
  longPressHint: "सुझाव: किसी गीत को देर तक दबाकर पसंदीदा में जोड़ें",
  dismissHint: "सुझाव हटाएं",
  browseByLetter: "पहले अक्षर से ब्राउज़ करें",
  emptySearchDesc: 'छोटा बोल-वाक्य या गायक का नाम आज़माएं, या "{query}" के लिए फ़िल्टर हटाएं। मिलती-जुलती स्पेलिंग भी खोज में आ जाती है।',
  emptyFilterDesc: "इस फ़िल्टर के लिए अभी कोई गीत उपलब्ध नहीं है।",
  emptyNoSongsTitle: "अभी कोई गीत नहीं।",
  emptyNoSongsDesc: "लाइब्रेरी से गीत नहीं मिल पाए।",
  offlineLibrary: "ऑफ़लाइन लाइब्रेरी चालू है",

  back: "वापस",
  present: "प्रस्तुत करें",
  linkCopied: "लिंक कॉपी हो गया!",
  imageShared: "इमेज शेयर के लिए तैयार",
  shareLink: "लिंक शेयर करें",
  shareImage: "इमेज शेयर करें",
  reportMistake: "बोल में गलती दिखी? हमें बताएं",

  setlistTitle: "सेटलिस्ट",
  presentSetlist: "सेटलिस्ट प्रस्तुत करें",
  setlistEmptyTitle: "आज की आराधना तैयार करें",
  setlistEmptyBody: "लाइब्रेरी से गीत जोड़ें, फिर आराधना में क्रम से प्रस्तुत करें।",
  browseSongs: "गीत देखें",
  moveUp: "ऊपर ले जाएं",
  moveDown: "नीचे ले जाएं",
  clearSetlist: "सेटलिस्ट खाली करें",

  favouritesTitle: "पसंदीदा",
  favouritesEmptyTitle: "अभी कोई पसंदीदा नहीं",
  favouritesEmptyBody: "किसी भी गीत के पास दिल पर टैप करें और उसे आराधना के लिए तैयार रखें।",

  settingsTitle: "सेटिंग्स",
  appearance: "थीम",
  themeDark: "डार्क",
  themeLight: "लाइट",
  themeAuto: "ऑटो",
  themeAutoHint: "ऑटो आपके फ़ोन की लाइट/डार्क सेटिंग के अनुसार चलता है।",
  appLanguage: "ऐप की भाषा",
  defaultLanguage: "बोल की डिफ़ॉल्ट भाषा",
  lyricsFontSize: "बोल का आकार",
  lyricsFontSizeHint: "सभी गीतों के लिए डिफ़ॉल्ट आकार",

  tryAgain: "फिर कोशिश करें",
  libraryLoadFailed: "गीत लोड नहीं हो पाए। इंटरनेट जांचें और फिर कोशिश करें।",
  undo: "वापस लाएं",
  setlistCleared: "सेटलिस्ट खाली हो गई",
  savedBadge: "जोड़ा गया",
  removedBadge: "हटाया गया",
  addFavourite: "पसंदीदा में जोड़ें",
  removeFavourite: "पसंदीदा से हटाएं",
  addSetlist: "सेटलिस्ट में जोड़ें",
  removeSetlist: "सेटलिस्ट से हटाएं",
  addNamedFavourite: "{title} पसंदीदा में जोड़ें",
  removeNamedFavourite: "{title} पसंदीदा से हटाएं",
  addNamedSetlist: "{title} सेटलिस्ट में जोड़ें",
  removeNamedSetlist: "{title} सेटलिस्ट से हटाएं",
  offlineMode: "ऑफ़लाइन मोड",
  updateReady: "नया वर्शन तैयार है",
  updateNow: "अपडेट करें",
  verseOfDay: "आज का वचन",
  shareVerse: "वचन को इमेज के रूप में शेयर करें",
  shareSong: "गीत शेयर करें",
  filterByChurch: "चर्च के अनुसार चुनें",

  songDetails: "गीत की जानकारी",
  artist: "गायक",
  ministry: "मिनिस्ट्री",
  languages: "भाषाएं",
  tags: "टैग",
  lyricsLanguage: "बोल की भाषा",

  exit: "बाहर",
  textSize: "अक्षर का आकार",
  switchLanguage: "बोल की भाषा बदलें",
  startScroll: "ऑटो-स्क्रॉल शुरू करें",
  stopScroll: "ऑटो-स्क्रॉल रोकें",
  scrollOn: "ऑटो-स्क्रॉल चालू है",
  scrollSpeed: "स्क्रॉल की गति",
  blankScreen: "स्क्रीन खाली करें",
  resumeLyrics: "बोल फिर दिखाएं",
  previousSong: "सेटलिस्ट का पिछला गीत",
  nextSong: "सेटलिस्ट का अगला गीत",

  sizeSmall: "छोटे अक्षर",
  sizeMedium: "मध्यम अक्षर",
  sizeLarge: "बड़े अक्षर",
  worshipPlanning: "आराधना की तैयारी",
  showSetlist: "सेटलिस्ट दिखाएं",
  showSetlistHint: "वर्शिप लीडर और टीम के लिए गीतों का क्रम बनाने की सुविधा।",
  about: "ऐप के बारे में",
  privacy: "गोपनीयता",
  aboutMeaning: "वंदना का अर्थ है आराधना और स्तुति करना",
  aboutBody: "भारतीय कलीसिया के लिए एक सरल वर्शिप लिरिक्स ऐप। बोल हिंदी और हिंग्लिश में, और वर्शिप लीडर के लिए प्रस्तुति मोड।",

  notifications: "नोटिफ़िकेशन",
  pushTitle: "पुश नोटिफ़िकेशन",
  pushHint: "हर दिन का वचन",
  pushUnsupported: "इस ब्राउज़र में नोटिफ़िकेशन नहीं चलते।",
  pushChecking: "जांच जारी है",
  pushOn: "चालू",
  pushOff: "बंद",
  pushBlocked: "ब्लॉक",
  pushBlockedHelp: "नोटिफ़िकेशन ब्लॉक हैं। ब्राउज़र या फ़ोन की सेटिंग्स से चालू करें।",
  pushOnDevice: "इस डिवाइस पर नोटिफ़िकेशन चालू हैं।",
  pushOffDevice: "इस डिवाइस पर नोटिफ़िकेशन बंद हैं।",
  pushNotSubscribed: "अनुमति मिल गई है, पर इस डिवाइस पर नोटिफ़िकेशन अभी चालू नहीं हैं।",
  pushNotEnabled: "नोटिफ़िकेशन चालू नहीं हुए। जब चाहें फिर टैप करें।",
  pushError: "नोटिफ़िकेशन अपडेट नहीं हो पाए। फिर कोशिश करें।",
  pushTest: "जांचें",
  pushTestSent: "इस डिवाइस पर टेस्ट नोटिफ़िकेशन भेजा गया।",

  updatesEmptyTitle: "अभी कोई अपडेट नहीं",
  updatesEmptyBody: "नए गीत और बदलाव यहां दिखेंगे।",
  totalSongs: "कुल गीत",
  latestUpdate: "ताज़ा अपडेट",
  updateWord: "अपडेट",
  updatesWord: "अपडेट",
};

const STRINGS: Record<UILanguage, UIStrings> = { en: EN, hi: HI };

function getStoredUILanguage(): UILanguage {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(UI_LANGUAGE_STORAGE_KEY);
  return stored === "hi" ? "hi" : "en";
}

interface UILanguageCtx {
  uiLang: UILanguage;
  setUILang: (lang: UILanguage) => void;
  t: UIStrings;
}

const UILanguageContext = createContext<UILanguageCtx>({
  uiLang: "en",
  setUILang: () => {},
  t: EN,
});

export function UILanguageProvider({ children }: { children: ReactNode }) {
  // SSR always renders English; the stored preference applies after
  // hydration (same pattern as the theme) to keep markup in sync.
  const [uiLang, setUILangState] = useState<UILanguage>("en");

  useEffect(() => {
    setUILangState(getStoredUILanguage());
  }, []);

  const setUILang = useCallback((lang: UILanguage) => {
    setUILangState(lang);
    try {
      localStorage.setItem(UI_LANGUAGE_STORAGE_KEY, lang);
      window.dispatchEvent(new CustomEvent(UI_LANGUAGE_EVENT));
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <UILanguageContext.Provider value={{ uiLang, setUILang, t: STRINGS[uiLang] }}>
      {children}
    </UILanguageContext.Provider>
  );
}

export function useUIStrings() {
  return useContext(UILanguageContext);
}

/**
 * For components rendered outside the Providers tree (e.g. DesktopNav in the
 * root layout). Reads the stored preference and follows changes via events.
 */
export function useUIStringsStandalone(): { uiLang: UILanguage; t: UIStrings } {
  const [uiLang, setUILangState] = useState<UILanguage>("en");

  useEffect(() => {
    const sync = () => setUILangState(getStoredUILanguage());
    sync();
    window.addEventListener(UI_LANGUAGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(UI_LANGUAGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { uiLang, t: STRINGS[uiLang] };
}
