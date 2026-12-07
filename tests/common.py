"""Спільне для тестів: шляхи, адреси, мок Firebase, перевірка виходу за межі."""
import os
T = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(T, '.out'); os.makedirs(os.path.join(OUT, 'shots'), exist_ok=True)
LOC = os.environ.get('LOC', 'http://127.0.0.1:8767/')      # сайт без акаунтів (порожній config)
CLOUD = os.environ.get('CLOUD', 'http://127.0.0.1:8768/')  # сайт з «акаунтами» на моку Firebase
LS = "JSON.parse(localStorage.getItem('zoryanyi-shlyakh-v1'))"
MOCK = {'firebase-app.js':"export const initializeApp=c=>({c});",
 'firebase-auth.js':"""export const getAuth=()=>({});export const onAuthStateChanged=(a,cb)=>{setTimeout(()=>cb(null),10);return()=>{}};
export const getRedirectResult=()=>Promise.resolve(null);export const connectAuthEmulator=()=>{};
export class GoogleAuthProvider{setCustomParameters(p){this.p=p}}
export const signInWithPopup=async()=>{window.__popup=(window.__popup||0)+1;const e=new Error('x');e.code=window.__gerr||'auth/operation-not-allowed';throw e};
export const signInWithRedirect=async()=>{window.__redirect=1};""",
 'firebase-firestore.js':"export const initializeFirestore=()=>({});export const getFirestore=()=>({});export const persistentLocalCache=()=>({});export const persistentMultipleTabManager=()=>({});"}
async def mock_firebase(page):
    async def fbr(route):
        await route.fulfill(status=200, content_type='application/javascript', body=MOCK[route.request.url.rsplit('/', 1)[1]], headers={'access-control-allow-origin': '*'})
    await page.route('https://www.gstatic.com/firebasejs/**', fbr)
async def no_fonts(route): await route.abort()
OVF = """(()=>{const out=[];const W=innerWidth;document.querySelectorAll('#app *, #sheet *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('.gcar,.cal-scroll,.seg2,.em-grid'))return;if(r.right>W+1||r.left<-1)out.push((e.className||e.tagName)+' '+Math.round(r.left)+'-'+Math.round(r.right));
 const p=e.parentElement; if(p&&!e.closest('.gcar,.cal-scroll')){const pr=p.getBoundingClientRect(); const cs=getComputedStyle(p); if(cs.overflow==='visible'&&pr.width&&(r.right>pr.right+1.5||r.left<pr.left-1.5)&&getComputedStyle(e).position!=='absolute'&&getComputedStyle(e).position!=='fixed')out.push('child-out: '+(e.className||e.tagName)+' in '+(p.className||p.tagName)+' '+Math.round(r.right-pr.right));}});return [...new Set(out)].slice(0,25)})()"""
