/* script.js - AI chat + YouTube random player + social previews */

// QUOTES
const quotes = [
  "Kerja cerdas, bukan hanya keras.",
  "Ide besar lahir dari tindakan kecil yang konsisten.",
  "Jangan menunggu inspirasi — ciptakanlah.",
  "Gagal adalah bukti bahwa kamu berani mencoba.",
  "Sederhana adalah bentuk kecanggihan tertinggi."
];
document.getElementById('quoteText').textContent = quotes[Math.floor(Math.random()*quotes.length)];
document.getElementById('nextQuote').addEventListener('click', ()=>{
  document.getElementById('quoteText').textContent = quotes[Math.floor(Math.random()*quotes.length)];
});

// CHAT
const chatBox = document.getElementById('chatBox');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const aiBadge = document.getElementById('aiBadge');

function appendMessage(text, role='assistant'){
  const d = document.createElement('div');
  d.className = 'chatMessage ' + (role==='user'?'user':'assistant');
  d.textContent = text;
  chatBox.appendChild(d);
  chatBox.scrollTop = chatBox.scrollHeight;
}

chatForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const prompt = chatInput.value.trim();
  if(!prompt) return;
  appendMessage(prompt,'user');
  chatInput.value='';
  appendMessage('Menunggu jawaban...','assistant');
  try{
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ prompt })
    });
    const j = await res.json();
    const assists = chatBox.querySelectorAll('.chatMessage.assistant');
    if(assists.length) assists[assists.length-1].remove();
    appendMessage(j.response || j.error || 'Maaf, tidak ada balasan.');
    if(j.model) aiBadge.textContent = 'Powered by ' + j.model;
  }catch(err){
    console.error(err);
    appendMessage('Gagal menghubungi server: '+ err.message);
  }
});

// MUSIC LISTS
const musicLists = {
  indo: [
    "Raisa - Kali Kedua",
    "Tulus - Monokrom",
    "Isyana Sarasvati - Tetap Dalam Jiwa",
    "Sheila On 7 - Dan",
    "NOAH - Separuh Aku",
    "Agnes Monica - Matahariku",
    "Dewa 19 - Kangen",
    "Glenn Fredly - Januari",
    "Mahalini - Sisa Rasa",
    "Rizky Febian - Kesempurnaan Cinta"
  ],
  west: [
    "Ed Sheeran Shape of You",
    "Adele Hello",
    "Coldplay Viva La Vida",
    "Maroon 5 Sugar",
    "The Weeknd Blinding Lights",
    "Bruno Mars Uptown Funk",
    "Imagine Dragons Believer",
    "Taylor Swift Shake It Off",
    "Queen Bohemian Rhapsody",
    "Bruno Mars Just The Way You Are"
  ],
  hiphop: [
    "Eminem Lose Yourself",
    "Drake Hotline Bling",
    "Kendrick Lamar HUMBLE",
    "Jay-Z Empire State of Mind",
    "Kanye West Stronger",
    "Lil Nas X Old Town Road",
    "Snoop Dogg Drop It Like It's Hot",
    "Travis Scott Sicko Mode",
    "Cardi B Bodak Yellow",
    "Nicki Minaj Super Bass"
  ],
  dangdut: [
    "Rhoma Irama Begadang",
    "Mansyur S - 702",
    "Inul Daratista - Bojo Galak",
    "Via Vallen - Sayang",
    "Nella Kharisma - Jaran Goyang",
    "Syahrini - Sesuatu",
    "Lesti Kejora - Kulepas Dengan Ikhlas",
    "Elvy Sukaesih - Selamat Malam",
    "Iis Dahlia - Payung Merah",
    "Cita Citata - Goyang Dumang"
  ]
};

function pickRandomFromCategory(cat){
  const list = (cat === 'all') ? [...musicLists.indo, ...musicLists.west, ...musicLists.hiphop, ...musicLists.dangdut] : musicLists[cat] || musicLists.indo;
  return list[Math.floor(Math.random()*list.length)];
}

function playRandom(cat){
  const query = pickRandomFromCategory(cat);
  const url = 'https://www.youtube.com/embed?listType=search&list=' + encodeURIComponent(query) + '&autoplay=1';
  const player = document.getElementById('ytPlayer');
  player.innerHTML = `<iframe width="100%" height="100%" src="${url}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  document.getElementById('ytMeta').innerText = 'Memutar: ' + query;
}

const categorySelect = document.getElementById('musicCategory');
document.getElementById('ytShuffleBtn').addEventListener('click', ()=> playRandom(categorySelect.value));
window.addEventListener('load', ()=> playRandom('all'));

// SOCIAL PREVIEW
async function fetchPreview(url){
  try{
    const res = await fetch('/api/preview?url=' + encodeURIComponent(url));
    if(!res.ok) throw new Error('Preview gagal');
    return await res.json();
  }catch(e){ console.error(e); return null; }
}

document.getElementById('previewTiktok').addEventListener('click', async ()=>{
  const url = document.getElementById('tiktokUrl').value.trim(); if(!url) return;
  const box = document.getElementById('tiktokPreview'); box.innerHTML='Memuat...';
  const j = await fetchPreview(url);
  if(j && j.ogImage) box.innerHTML = `<img src="${j.ogImage}" style="max-width:100%;height:auto;display:block"><div style="padding:6px;color:#223">${j.title||''}</div>`;
  else box.innerText='Tidak dapat menampilkan preview.';
});

document.getElementById('previewInsta').addEventListener('click', async ()=>{
  const url = document.getElementById('instaUrl').value.trim(); if(!url) return;
  const box = document.getElementById('instaPreview'); box.innerHTML='Memuat...';
  const j = await fetchPreview(url);
  if(j && j.ogImage) box.innerHTML = `<img src="${j.ogImage}" style="max-width:100%;height:auto;display:block"><div style="padding:6px;color:#223">${j.title||''}</div>`;
  else box.innerText='Tidak dapat menampilkan preview.';
});
