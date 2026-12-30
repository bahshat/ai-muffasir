import { buildCacheKey, withCache } from '../store/cacheStore.js';
import { formatVerseKey, normalizeWords, formatTafsirWithIndoPakArabic } from '../utils/formatters.js';
const Q='https://api.quran.com/api/v4', A='https://api.alquran.cloud/v1', J='https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions';
export async function fetchChapters(){return withCache(buildCacheKey('meta','chapters'),async()=>{const r=await fetch(`${Q}/chapters?language=en`);if(!r.ok)throw Error('Failed to load Surah list');return (await r.json()).chapters;});}
async function fetchEdition(s,a,edition){try{const r=await fetch(`${J}/${edition}/${s}/${a}.json`);if(!r.ok)return '';return (await r.json())?.text||'';}catch{return '';}}
export async function fetchVerseBundle(surah,ayat){const key=formatVerseKey(surah,ayat);return withCache(buildCacheKey('verse_bundle_v3',`${surah}_${ayat}`),async()=>{
 const [wr,roman,romanJunagarhi,romanAhmed,urdu,editions,tafsir]=await Promise.all([
  fetch(`${Q}/verses/by_key/${key}?words=true&word_fields=text_indopak,text_uthmani,transliteration,translation,root,lemma&audio=7`).then(r=>{if(!r.ok)throw Error('Quran word data unavailable');return r.json();}),
  fetchEdition(surah,ayat,'urd-abulaalamaududi-la'),fetchEdition(surah,ayat,'urd-muhammadjunagarh-la'),fetchEdition(surah,ayat,'urd-ahmedali-la'),fetchEdition(surah,ayat,'urd-maududi'),
  fetch(`${A}/ayah/${key}/editions/en.maududi,en.yusufali,ur.maududi,ur.junagarhi,ur.ahmedali,ur.jalandhry`).then(r=>r.ok?r.json():{data:[]}).catch(()=>({data:[]})),
  fetch(`${Q}/tafsirs/169/by_ayah/${key}`).then(r=>r.ok?r.json():null).catch(()=>null)
 ]);
 const verse=wr.verse||{}, ed=editions.data||[], get=id=>ed.find(x=>x.edition?.identifier===id)?.text||'', clean=x=>formatTafsirWithIndoPakArabic(x||'');
 const audio=verse.audio?.url||''; const audioUrl=audio?(audio.startsWith('http')?audio:`https://verses.quran.com/${audio}`):null;
 const romanText=roman||romanJunagarhi||romanAhmed||'Roman Urdu translation unavailable for this verse.';
 const commentaries={
  'maududi-en':clean(get('en.maududi')),'yusufali-en':clean(get('en.yusufali')),
  'ibnkathir-en':clean(tafsir?.tafsir?.text||''),
  'maududi-ur':clean(get('ur.maududi')),'junagarhi-ur':clean(get('ur.junagarhi')),
  'ahmedali-ur':clean(get('ur.ahmedali')),'jalandhry-ur':clean(get('ur.jalandhry')),
  'maududi-roman':clean(roman||''),'junagarhi-roman':clean(romanJunagarhi||'')
 };
 return {verseKey:key,words:normalizeWords(verse.words),audioUrl,romanUrdu:romanText,urdu:get('ur.maududi')||urdu||'',commentaries,tafsirs:{maududi:commentaries['maududi-en'],taqi:commentaries['ibnkathir-en'],yusufali:commentaries['yusufali-en']}};
});}
