const SETTINGS_KEY = 'ai_mufassir_settings_v1';

export const DEFAULT_PROMPT = `You are a knowledgeable, respectful Islamic scholar assistant.
Synthesize the provided Tafsir commentaries from all selected Mufassirs for this Quranic Ayat.
Write the output in Roman script using simple, everyday Indo-Pak spoken Urdu/Hindi mixed with natural Islamic terminology (e.g., Hidayat, Taqwa, Sabr, Shukr, Dunya, Akhirah).
Keep the tone warm, clear, and easy to understand for a common reader.
Return ONLY valid JSON matching the exact schema requested.`;

export const DEFAULT_SETTINGS = {
  apiKey: '',
  model: 'gemini-2.5-flash-lite',
  activeScholars: ['maududi', 'taqi', 'yusufali'],
  customPrompt: DEFAULT_PROMPT,
};

export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(partial) {
  const updated = { ...getSettings(), ...partial };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  return updated;
}
