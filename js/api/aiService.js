import { buildCacheKey, withCache } from '../store/cacheStore.js';
export const COMMENTARIES = [
 {id:'maududi-en',name:'Abul A\'la Maududi',language:'English',script:'English',kind:'Tafsir / translation'},
 {id:'yusufali-en',name:'Abdullah Yusuf Ali',language:'English',script:'English',kind:'Translation'},
 {id:'ibnkathir-en',name:'Ibn Kathir',language:'English',script:'English',kind:'Tafsir'},
 {id:'maududi-ur',name:'Abul A\'la Maududi',language:'Urdu',script:'Urdu script',kind:'Tafsir / translation'},
 {id:'junagarhi-ur',name:'Muhammad Junagarhi',language:'Urdu',script:'Urdu script',kind:'Translation'},
 {id:'ahmedali-ur',name:'Ahmed Ali',language:'Urdu',script:'Urdu script',kind:'Translation'},
 {id:'jalandhry-ur',name:'Fateh Muhammad Jalandhry',language:'Urdu',script:'Urdu script',kind:'Translation'},
 {id:'maududi-roman',name:'Abul A\'la Maududi',language:'Roman Urdu',script:'Roman Urdu',kind:'Romanised edition'},
 {id:'junagarhi-roman',name:'Muhammad Junagarhi',language:'Roman Urdu',script:'Roman Urdu',kind:'Romanised edition'},
];
const OUTPUT_LABEL={roman:'Roman Urdu',urdu:'Urdu script',english:'English'};
export function buildMultiTafsirPayload({verseKey,arabicText,commentaries,language,customPrompt}){
 const sources=Object.entries(commentaries||{}).map(([id,text])=>`### ${COMMENTARIES.find(x=>x.id===id)?.name||id} (${COMMENTARIES.find(x=>x.id===id)?.language||'Unknown'})\n${text}`).join('\n\n');
 return `${customPrompt}\n\nAyat: ${verseKey}\nArabic: ${arabicText}\nOutput language: ${OUTPUT_LABEL[language]||language}\n\nSelected source texts (preserve attribution):\n${sources}\n\nReturn JSON: {"summary":"...","tadabbur_points":["..."],"source_notes":"..."}`;
}
async function askGemini(prompt,settings){
 if(!settings.geminiApiKey) throw new Error('Gemini API key is not configured.');
 const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(settings.geminiModel||'gemini-2.5-flash-lite')}:generateContent?key=${encodeURIComponent(settings.geminiApiKey)}`;
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
 const j=await r.json().catch(()=>({})); if(!r.ok) throw new Error(j?.error?.message||`Gemini error ${r.status}`);
 const txt=j?.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join('')||''; return JSON.parse(txt.replace(/^```(?:json)?|```$/g,'').trim());
}
async function askOpenAI(prompt,settings){
 if(!settings.openaiApiKey) throw new Error('OpenAI API key is not configured.');
 const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${settings.openaiApiKey}`},body:JSON.stringify({model:settings.openaiModel||'gpt-4o-mini',messages:[{role:'system',content:'Return only valid JSON. Do not add markdown fences.'},{role:'user',content:prompt}],response_format:{type:'json_object'}})});
 const j=await r.json().catch(()=>({})); if(!r.ok) throw new Error(j?.error?.message||`OpenAI error ${r.status}`);
 return JSON.parse(j?.choices?.[0]?.message?.content||'{}');
}
export async function generateAyatSummaryAndTadabbur({verseKey,arabicText,commentaries,settings}){
 const ids=Object.keys(commentaries||{}).sort(); if(!ids.length) throw new Error('Select at least one commentary first.');
 const key=buildCacheKey('ai_summary_v3',`${verseKey}_${ids.join('-')}_${settings.summaryLanguage}_${settings.geminiModel}_${settings.openaiModel}`);
 return withCache(key,async()=>{
  const prompt=buildMultiTafsirPayload({verseKey,arabicText,commentaries,language:settings.summaryLanguage,customPrompt:settings.customPrompt});
  let geminiError;
  try { const result=await askGemini(prompt,settings); return {...result,provider:'Gemini'}; }
  catch(e){geminiError=e;}
  try { const result=await askOpenAI(prompt,settings); return {...result,provider:'OpenAI',fallbackReason:geminiError?.message||'Gemini unavailable'}; }
  catch(openaiError){ throw new Error(`Gemini failed: ${geminiError?.message||'unknown error'}\nOpenAI fallback failed: ${openaiError.message}`); }
 });
}
export async function explainWordGrammar({word,verseKey,settings}){
 const prompt=`Explain this Quranic Arabic word's grammar for a learner. Return JSON {"grammar_urdu":"...","grammar_english":"..."}. Be cautious; state uncertainty rather than guessing. Word: ${word.arabic}; root: ${word.root||'not supplied'}; lemma: ${word.lemma||'not supplied'}; transliteration: ${word.transliteration}; Quran reference: ${verseKey}. Explain صرف، نحو، صیغہ، اعراب in concise Urdu script and English.`;
 try{return await askGemini(prompt,settings);}catch(e){return await askOpenAI(prompt,settings);}
}
