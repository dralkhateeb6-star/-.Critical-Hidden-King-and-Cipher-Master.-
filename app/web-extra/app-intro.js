/* App-only launch screen (the CRITICAL logo) and the new emblem on the game's screens. Added to the app's copy of the suite by
   scripts/sync-web.sh; the game file itself is not changed. */
(function(){
  // The owner's new CRITICAL emblem everywhere in place of the drawn one: the big logo (svg.logo),
  // the faint watermark (svg.wm) and any other use of the drawn emblem symbol (#lg).
  // The game opens each edition with document.write, which replaces the page, so the same style
  // is also added to every page the game writes.
  var CSS='svg.logo,svg.wm,svg:has(>use[href="#lg"]){background:url(img/emblem.webp) center/contain no-repeat}'+
          'svg.logo>*,svg.wm>*,svg:has(>use[href="#lg"])>*{display:none}';
  var st=document.createElement('style'); st.textContent=CSS;
  (document.head||document.documentElement).appendChild(st);
  var ow=Document.prototype.write;
  Document.prototype.write=function(h){
    if(typeof h==='string'&&/<html[\s>]/i.test(h)) h=h+'<style id="app-emblem">'+CSS+'</style>';
    return ow.apply(this,arguments.length>1?[h].concat([].slice.call(arguments,1)):[h]);
  };
  try{ var n=performance.getEntriesByType("navigation")[0]; if(n&&n.type==="reload") return; }catch(e){}
  var d=document.createElement('div');
  d.setAttribute('style','position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#10172a;transition:opacity .5s ease');
  var s=document.createElement('div');
  s.setAttribute('role','img'); s.setAttribute('aria-label','Critical: Hidden King');
  s.setAttribute('style','flex:none;width:min(100vw,100vh);aspect-ratio:1;background:url(img/intro.jpg) center/100% 100%');
  d.appendChild(s);
  function show(){ document.body.appendChild(d);
    setTimeout(function(){ d.style.opacity='0'; d.style.pointerEvents='none'; setTimeout(function(){ d.remove(); },550); },1800); }
  if(document.body) show(); else document.addEventListener('DOMContentLoaded',show);
})();
