/* Guangyu Hanyu · Quyển 4 · mã học viên & giải mã bài học */
(function(){
const LS_SESS="gyq4_sess", LS_DEV="gyhy_dev", REFRESH_MS=2*24*3600*1000;
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
function devId(){let d=ls.get(LS_DEV);if(!d){d=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,"").slice(0,16);ls.set(LS_DEV,d)}return d}
function devLabel(){const u=navigator.userAgent;const os=/iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Android/.test(u)?"Android":/Mac/.test(u)?"Mac":/Windows/.test(u)?"Windows":"Khác";
  const br=/Edg\//.test(u)?"Edge":/CriOS|Chrome\//.test(u)?"Chrome":/FxiOS|Firefox/.test(u)?"Firefox":/Safari/.test(u)?"Safari":"";return os+(br?" · "+br:"")}
const ERR={missing:"Bạn chưa nhập mã.",notfound:"Mã không đúng. Kiểm tra lại hoặc liên hệ Thầy Vy.",expired:"Mã đã hết hạn. Liên hệ Thầy Vy để gia hạn.",devices:"Mã này đã dùng trên quá nhiều thiết bị. Liên hệ Thầy Vy.",
  locked:"Mã đang tạm khóa. Liên hệ Thầy Vy.",nodate:"Mã chưa được kích hoạt. Liên hệ Thầy Vy.",noserver:"Trang chưa được cấu hình máy chủ (gy-config.js).",network:"Không kết nối được. Kiểm tra mạng rồi thử lại."};
async function call(code){
  if(!window.GY_SCRIPT_URL) return {ok:false,error:"noserver"};
  const u=window.GY_SCRIPT_URL+"?code="+encodeURIComponent(code)+"&dev="+encodeURIComponent(devId())+"&label="+encodeURIComponent(devLabel())+"&t="+Date.now();
  try{const r=await fetch(u,{redirect:"follow",cache:"no-store"});return await r.json()}catch(e){return {ok:false,error:"network"}}
}
const GY={
  ERR, devId,
  session(){const s=ls.get(LS_SESS);if(!s)return null;if(new Date(s.exp)<new Date()){return null}return s},
  rawSession(){return ls.get(LS_SESS)},
  async login(code){code=String(code||"").replace(/\s+/g,"").toUpperCase();if(!code)return {ok:false,error:"missing"};
    const r=await call(code);if(r.ok){ls.set(LS_SESS,{code,name:r.name,exp:r.expires,lessons:r.lessons,keys:r.keys,ts:Date.now()})}return r},
  async refresh(force){const s=ls.get(LS_SESS);if(!s)return null;
    /* Trang chủ: luôn hỏi máy chủ. Trang bài: chỉ hỏi khi chưa có khóa bài này, để mở bài nhanh. */
    const onLesson=typeof UNIT!=="undefined", needUnit=onLesson&&!(s.keys&&s.keys[UNIT]);
    if(!force&&onLesson&&!needUnit&&Date.now()-s.ts<REFRESH_MS&&new Date(s.exp)>new Date())return s;
    const r=await call(s.code);if(r.ok){const n={code:s.code,name:r.name,exp:r.expires,lessons:r.lessons,keys:r.keys,ts:Date.now()};ls.set(LS_SESS,n);return n}
    if(r.error&&r.error!=="network"&&r.error!=="noserver"){ls.del(LS_SESS);return null}return GY.session()},
  logout(){ls.del(LS_SESS)},
  key(unit){const s=GY.session();return s&&s.keys?s.keys[unit]||null:null},
  async decrypt(unit,b64){const k=GY.key(unit);if(!k)throw new Error("nokey");
    const raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const kb=new Uint8Array(k.match(/../g).map(h=>parseInt(h,16)));
    const key=await crypto.subtle.importKey("raw",kb,"AES-GCM",false,["decrypt"]);
    const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},key,raw.slice(12));
    if(typeof DecompressionStream==="undefined")throw new Error("old");
    return await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).text()},
  fmtDate(d){const x=new Date(d);return x.toLocaleDateString("vi-VN")}
};
window.GY=GY;
})();

/* ====== Bấm logo trên banner: trong bài → về danh sách bài của khoá; ở trang danh sách → về trang chủ Guangyu Hanyu ====== */
(function () {
  if (window.__gyLogo) return; window.__gyLogo = 1;
  function gyLogo() {
    var f = (location.pathname.split('/').pop() || '').toLowerCase();
    if (/^bai-giang/.test(f)) return;
    try { if (!document.getElementById('gy-bal')) { var st = document.createElement('style'); st.id = 'gy-bal'; st.textContent = '.brand>div>span{display:block}.brand span,.brand b,.bk,.b1,.b2,.box .sub,.lk .vi,.card .kind{text-wrap:balance}'; (document.head || document.documentElement).appendChild(st); } } catch (e) { }
    var dich = (!f || /^index/.test(f)) ? 'https://guangyuhanyu.github.io/' : 'index.html';
    function gan() {
      var l = document.querySelectorAll('img');
      for (var k = 0; k < l.length; k++) {
        var i = l[k];
        if (i.getAttribute('data-gy-logo')) continue;
        var nhan = (i.getAttribute('alt') || '') + ' ' + (i.className || '');
        if (!/logo|guangyu/i.test(nhan)) continue;
        if (!i.closest('header,.banner,.gy-banner,.brand,.lk,.box,.gate-block,.top,.topbar')) continue;
        if (i.closest('.slide,[class*="slide"],.stage,.deck,.wm,.watermark')) continue;
        var cs = getComputedStyle(i);
        if (cs.pointerEvents === 'none' || parseFloat(cs.opacity) < 0.5) continue;
        i.setAttribute('data-gy-logo', '1');
        if (i.closest('a[href]')) continue;
        i.style.cursor = 'pointer'; i.title = 'Về trang chủ';
        i.setAttribute('role', 'link'); i.setAttribute('tabindex', '0');
        i.addEventListener('click', function (e) { e.preventDefault(); location.href = dich; });
        i.addEventListener('keydown', function (e) { if (e.key === 'Enter') location.href = dich; });
      }
    }
    gan();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gan);
    window.addEventListener('load', gan);
  }
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.id === 'gy-logo-js') { gyLogo(); return; }
  gyLogo();
  var w = document.write;
  document.write = function (h) {
    if (arguments.length === 1 && typeof h === 'string') {
      var p = h.toLowerCase().lastIndexOf('</body>');
      if (p > -1) h = h.slice(0, p) + '<script>(' + gyLogo.toString() + ')()<\/script>' + h.slice(p);
    }
    return w.apply(document, arguments.length === 1 ? [h] : arguments);
  };
})();

/* ====== (10.6) Chữ mờ tên học viên trên trang bài + ghi nhận thiết bị mở bài (cảnh báo mã dùng chung) ====== */
(function () {
  if (window.__gyThem) return; window.__gyThem = 1;
  var SB = 'https://tifzrefqfygavobfjysi.supabase.co', K = 'sb_publishable_PS5aOpMFzG8tC25KC5yFMg_XZFV1uli';
  function phien() { try { var G = window.GY || {}, s = (G.rawSession && G.rawSession()) || (G.session && G.session()); return s && /^\d{8}$/.test(String(s.code || '')) ? s : null; } catch (e) { return null; } }
  function laThay() { try { return localStorage.getItem('gy-teacher') === '1' || /[?&]gv=1/.test(location.search); } catch (e) { return false; } }
  var trangChu = /\/(index\.html)?$/.test(location.pathname);
  /* chữ mờ: tên + mã lặp chéo khắp trang, không chặn bấm, in ra cũng có */
  function chuMo(s) {
    if (trangChu || laThay() || document.getElementById('gyChuMo')) return;
    var t = (String(s.name || '').trim() + ' · ' + s.code).replace(/[<&"]/g, '');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="340" height="190"><text x="20" y="120" transform="rotate(-22 170 95)" font-family="Be Vietnam Pro,Helvetica,Arial,sans-serif" font-size="15" fill="#2a5d76" fill-opacity=".09">' + t + '</text></svg>';
    var d = document.createElement('div'); d.id = 'gyChuMo'; d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147480000;pointer-events:none;background-repeat:repeat;-webkit-print-color-adjust:exact;print-color-adjust:exact;background-image:url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
    document.body.appendChild(d);
  }
  /* thiết bị: 1 lần/ngày/quyển/mã */
  function ghiThietBi(s) {
    try {
      var repo = (location.pathname.split('/')[1] || '').toLowerCase(), hom = new Date().toISOString().slice(0, 10), k = 'gy-tb-' + repo + '-' + s.code;
      if (localStorage.getItem(k) === hom) return;
      var d = localStorage.getItem('gy-thiet-bi'); if (!d) { d = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('gy-thiet-bi', d); }
      var ua = navigator.userAgent, may = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Máy khác';
      var tr = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Zalo/i.test(ua) ? 'Zalo' : /Safari/.test(ua) ? 'Safari' : '';
      fetch(SB + '/rest/v1/rpc/ghi_thiet_bi', { method: 'POST', keepalive: true, headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_ma: String(s.code), p_tb: d, p_nhan: may + (tr ? ' · ' + tr : ''), p_sach: repo }) })
        .then(function (r) { if (r.ok) localStorage.setItem(k, hom); }).catch(function () { });
    } catch (e) { }
  }
  /* trang bài khoá được viết lại cả trang sau khi giải mã → kiểm tra định kỳ, mất chữ mờ thì gắn lại */
  var daGhi = false;
  setInterval(function () {
    var s = phien(); if (!s || !document.body) return;
    if (!document.getElementById('gyChuMo')) chuMo(s);
    if (!daGhi && !laThay()) { daGhi = true; ghiThietBi(s); }
  }, 1200);
})();
