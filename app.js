const $ = selector => document.querySelector(selector);
const paths = {
 terminal:'M3 4h18v16H3z M7 9l3 3-3 3m6 0h4',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15',
 list:'M3 6l2 2 4-5M12 6h9M3 15l2 2 4-5M12 15h9',
 x:'M3 3h5l13 18h-5z M20 3l-7 8M4 21l7-8',
 clip:'M9 5H5v16h14V5h-4 M9 3h6v4H9z',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 15v2',
 arrow:'M4 12h16m-6-6 6 6-6 6'
};
document.querySelectorAll('i[data-icon]').forEach(icon => {
 if (!Object.hasOwn(paths, icon.dataset.icon)) return;
 icon.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[icon.dataset.icon]+'"/></svg>';
});

const tracked = new Set();
async function trackOnce(event) {
  if (location.origin !== 'https://ninjavault.pages.dev' || tracked.has(event)) return;
  const storageKey = 'nv:event:' + event;
  try { if (localStorage.getItem(storageKey)) return; } catch {}
  tracked.add(event);
  try {
    const response = await fetch('/api/event', {
      method: 'POST', credentials: 'omit', keepalive: true,
      headers: {
        'X-Pack-Event': event,
        'X-Pack-Source': location.pathname === '/x' ? 'x' : 'other'
      }
    });
    if (response.status !== 204) { tracked.delete(event); return; }
    try { localStorage.setItem(storageKey, '1'); } catch {}
  } catch { tracked.delete(event); }
}

const key = 'graphify-pack-unlocked';
const post = $('#post');
const error = $('#error');
let followed = false;
function showPack(animate = false) {
 $('#locked').hidden = true;
 $('#pack').hidden = false;
 if (animate) {
   window.scrollTo(0,0);
   $('#pack h1').focus({preventScroll:true});
   if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
     $('#pack').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],300);
 }
}
try { if(localStorage.getItem(key)==='yes') showPack(); } catch {}
$('#follow').onclick = () => {
 followed = true;
 trackOnce('follow_click');
 $('#one').textContent = '✓';
 $('#one').className = 'done';
 error.textContent = '';
};
post.oninput = () => error.textContent = '';
$('#paste').onclick = async () => {
 post.focus();
 try {
   post.value = (await navigator.clipboard.readText()).trim();
   error.textContent = '';
 } catch {
   error.textContent = 'Use Ctrl+V, ⌘V or long-press the field to paste.';
 }
};
function validLink(value) {
 try {
   const url = new URL(value.trim());
   return /^https?:$/.test(url.protocol) &&
     /(^|\.)(x|twitter)\.com$/i.test(url.hostname) &&
     /\/status\/\d+\b/.test(url.pathname);
 } catch { return false; }
}
$('form').onsubmit = event => {
 event.preventDefault();
 if (!validLink(post.value)) {
   error.textContent = 'Enter a valid X or Twitter post URL with /status/ and a post ID.';
   post.focus();
 } else if (!followed) {
   error.textContent = 'Open the follow link in step 1 first.';
   $('#follow').focus();
 } else {
   try { localStorage.setItem(key,'yes'); } catch {}
   showPack(true);
   trackOnce('pack_unlock');
 }
};
$('#copy').onclick = async function() {
 try {
   await navigator.clipboard.writeText($('#prompt').textContent);
   trackOnce('prompt_copy');
   this.textContent = 'Copied ✓';
 } catch {
   const range = document.createRange();
   range.selectNodeContents($('#prompt'));
   getSelection().removeAllRanges();
   getSelection().addRange(range);
   this.textContent = 'Prompt selected — copy manually';
 }
 setTimeout(()=>this.textContent='Copy Prompt',2500);
};
