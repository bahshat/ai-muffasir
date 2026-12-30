const SETTINGS_KEY = 'ai_mufassir_settings_v2';
export const DEFAULT_PROMPT = `You are a careful Quran study assistant. Synthesize only the supplied commentary sources. Distinguish what the mufassir says from your own explanation. Do not invent asbab al-nuzul, hadith, rulings, or scholarly consensus. Mention differences between selected sources where relevant. Write in the selected output language and script. Return valid JSON with summary and tadabbur_points.`;
export const DEFAULT_SETTINGS = {
  geminiApiKey: '', geminiModel: 'gemini-2.5-flash-lite',
  openaiApiKey: '', openaiModel: 'gpt-4o-mini',
  activeCommentaries: ['maududi-en','yusufali-en','ibnkathir-en'],
  summaryLanguage: 'roman', arabicFont: 'naskh', urduFont: 'nastaliq', englishFont: 'inter', layout: 'split', theme: 'slate', panelWidth: 45, arabicSize: 34, urduSize: 22, romanSize: 18, englishSize: 16, ttsEngine: 'auto', ttsVoice: 'Iapetus', cloudTtsApiKey: '',
  customPrompt: DEFAULT_PROMPT,
};
export function getSettings(){
  try { const old=JSON.parse(localStorage.getItem('ai_mufassir_settings_v1')||'{}'); const cur=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'); return {...DEFAULT_SETTINGS,...old,...cur,geminiApiKey:cur.geminiApiKey??old.geminiApiKey??old.apiKey??'',activeCommentaries:cur.activeCommentaries??old.activeCommentaries??old.activeScholars?.map(id=>({maududi:'maududi-en',yusufali:'yusufali-en',taqi:'ibnkathir-en'}[id]||id))??DEFAULT_SETTINGS.activeCommentaries}; }
  catch { return {...DEFAULT_SETTINGS}; }
}
export function saveSettings(partial){ const updated={...getSettings(),...partial}; localStorage.setItem(SETTINGS_KEY,JSON.stringify(updated)); return updated; }
