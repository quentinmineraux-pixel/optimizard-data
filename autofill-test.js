(function(){
if (window.__opti) return;
var SIGNUP = /(s['’]?inscri|inscription|cr[ée]er (un |mon |votre )?compte|inscrivez|inscris-toi|ouvrir un compte|nouveau compte|pas (encore )?de compte|register|sign ?up|create (an )?account|rejoindre)/i;
var LOGIN = /(connexion|se connecter|me connecter|identifi|log ?in|sign ?in|mon compte)/i;
var PLAY = /^\s*(jouer|jouez|je joue|participez|tentez|participer|je participe|je tente|tenter ma chance|tente ta chance|commencer|c'est parti|go|start|play|lancer|ouvrir la case|ouvrir|d[ée]couvrir|valider ma participation)\b/i;
var SUBMIT = /(valider|je valide|envoyer|participer|participez|je participe|je joue|jouer|jouez|je m'inscris|s'inscrire|cr[ée]er|inscription|continuer|suivant|confirmer|terminer|submit|register|sign up|connexion|se connecter|me connecter|go)/i;
var NEWSLETTER_YES = /(accepte de recevoir|recevoir (la |les )?(newsletter|offres|actualit)|avec (la )?newsletter|j'accepte les offres)/i;
var NEWSLETTER_NO = /(sans (recevoir )?(la )?newsletter|sans les offres|non merci|ne souhaite pas|pas recevoir|ne pas recevoir)/i;
var OPTIN = /(newsletter|offres|partenaires|bons plans|actualit[ée]s|informations commerciales|communications|sms|promotion)/i;
var RULES = /(r[eè]glement|rgpd|cgu|conditions g[ée]n[ée]rales|conditions de participation|j'ai lu|majeur|18 ans|politique de confidentialit)/i;
var DONE = /(participation (a bien [ée]t[ée] |est )?(enregistr|prise en compte|valid)|merci (pour|de) (ta|votre) participation|vous avez gagn|tu as gagn|vous avez perdu|tu as perdu|perdu !|dommage|pas gagn|retentez|revenez demain|reviens demain|[àa] demain|d[ée]j[àa] particip|d[ée]j[àa] jou[ée]|bonne chance pour le tirage|inscrit au tirage)/i;
var MONTHS = ['janv','f[ée]v','mars','avr','mai','juin','juil','ao[uû]','sept','oct','nov','d[ée]c'];
var MAP = {
  email:[/e-?mail|courriel|adresse mail/],
  firstname:[/pr[eé]nom|first.?name|given|fname/],
  lastname:[/(^|[^a-z])nom([^a-z]|$)|last.?name|family|surname|lname/],
  phone:[/t[eé]l|phone|mobile|portable|gsm/],
  zip:[/code.?postal|postal|zip|(^|[^a-z])cp([^a-z]|$)/],
  city:[/ville|city|commune|localit/],
  address:[/adresse|address|rue|street|voie/],
  birth:[/naissance|birth|dob|anniversaire|bday/],
  username:[/pseudo|username|identifiant|nom d'utilisateur|login/]
};
function vis(el){ var r=el.getBoundingClientRect(); var s=getComputedStyle(el); return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&parseFloat(s.opacity||'1')>0.05; }
function txt(el){ var t=el.innerText||el.value||el.getAttribute('aria-label')||el.title||'';
  if(!t&&el.querySelector){ var im=el.querySelector('img[alt]'); if(im) t=im.alt.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,''); }
  return (t+'').replace(/\s+/g,' ').trim(); }
function label(el){
  var t=[el.name,el.id,el.placeholder,el.getAttribute('aria-label'),el.getAttribute('autocomplete'),el.getAttribute('data-name'),el.getAttribute('formcontrolname')].join(' ');
  var doc=el.ownerDocument||document;
  var lb=el.getAttribute('aria-labelledby'); if(lb){ lb.split(/\s+/).forEach(function(id){ var x=doc.getElementById(id); if(x) t+=' '+x.textContent; }); }
  var host=el.closest('md-datepicker,md-input-container,[formcontrolname],mat-form-field'); if(host){ t+=' '+(host.getAttribute('name')||''); var hl=host.querySelector('label'); if(hl) t+=' '+hl.textContent; var mc=host.closest('md-input-container'); if(mc&&mc!==host){ var ml=mc.querySelector('label'); if(ml) t+=' '+ml.textContent; } }
  if(el.id){ try{ var l=doc.querySelector('label[for="'+CSS.escape(el.id)+'"]'); if(l) t+=' '+l.textContent; }catch(e){} }
  var p=el.closest('label'); if(p) t+=' '+p.textContent;
  var prev=el.previousElementSibling; if(prev&&/label|span|p|div|legend/i.test(prev.tagName)&&prev.textContent.length<60) t+=' '+prev.textContent;
  var par=el.parentElement; if(par&&!p&&par.textContent.length<80) t+=' '+par.textContent;
  return t.toLowerCase();
}
function all(sel){ var out=[].slice.call(document.querySelectorAll(sel)); [].slice.call(document.querySelectorAll('iframe')).forEach(function(f){ try{ out=out.concat([].slice.call(f.contentDocument.querySelectorAll(sel))); }catch(e){} }); return out; }
function inputs(withRO){ return all('input,select,textarea').filter(function(e){ return vis(e)&&!e.disabled&&(withRO||!e.readOnly); }); }
function clickables(){ return all('a,button,[role=button],input[type=submit],input[type=button],[onclick]').filter(vis); }
function passwords(){ return inputs().filter(function(e){ return (e.type||'').toLowerCase()==='password'; }); }
function boxText(b){ return label(b)+' '+(b.parentElement?b.parentElement.textContent:''); }
function checks(){
  var out=[];
  all('input[type=checkbox]').forEach(function(e){ if(e.disabled||/altcha|captcha/i.test(e.id+e.name)) return; var doc=e.ownerDocument; var l=e.closest('label')||(e.id&&doc.querySelector('label[for="'+e.id+'"]'))||e.parentElement; if(!vis(e)&&!(l&&vis(l))) return;
    out.push({el:e, tgt:(l&&vis(l))?l:e, on:e.checked, text:(label(e)+' '+(l?l.textContent:'')).toLowerCase()}); });
  all('md-checkbox,[role=checkbox]').forEach(function(e){ if(e.tagName==='INPUT'||!vis(e)) return; out.push({el:e, tgt:e, on:e.getAttribute('aria-checked')==='true'||e.classList.contains('md-checked'), text:((e.getAttribute('aria-label')||'')+' '+(e.innerText||'')).toLowerCase()}); });
  return out;
}
function rulesText(t){ return RULES.test(t) && !/optin|opt-in/.test(t) && !(OPTIN.test(t) && !/r[eè]glement|cgu|conditions|rgpd/i.test(t)); }
function isRules(b){ var t=boxText(b); return RULES.test(t) && !(OPTIN.test(t) && !/r[eè]glement|cgu|conditions/i.test(t)); }
function setVal(el,v){
  var ro=el.readOnly; if(ro) el.removeAttribute('readonly');
  var w=(el.ownerDocument&&el.ownerDocument.defaultView)||window;
  var proto=el.tagName==='SELECT'?w.HTMLSelectElement.prototype:el.tagName==='TEXTAREA'?w.HTMLTextAreaElement.prototype:w.HTMLInputElement.prototype;
  var d=Object.getOwnPropertyDescriptor(proto,'value'); try{ el.focus(); }catch(e){} d.set.call(el,v);
  ['input','change','keyup','blur'].forEach(function(n){ el.dispatchEvent(new Event(n,{bubbles:true})); });
  if(ro) el.setAttribute('readonly','');
}
function pickOption(sel, test){ for(var j=0;j<sel.options.length;j++){ var o=sel.options[j]; if(test(o.text.toLowerCase().trim(), (o.value||'').toLowerCase())){ setVal(sel,o.value); return true; } } return false; }
function birthParts(s){ var m=(s||'').match(/(\d{1,2})\D(\d{1,2})\D(\d{4})/); return m?{d:+m[1],m:+m[2],y:+m[3]}:null; }
function fmtBirth(el,b){
  var d=('0'+b.d).slice(-2), mo=('0'+b.m).slice(-2);
  if(el.type==='date') return b.y+'-'+mo+'-'+d;
  var ph=(el.placeholder||'').toLowerCase();
  if(/^(aaaa|yyyy)/.test(ph)) return b.y+'-'+mo+'-'+d;
  return d+'/'+mo+'/'+b.y;
}
function setBirth(el,b){
  var v=fmtBirth(el,b); setVal(el,v);
  try{ if(el._flatpickr) el._flatpickr.setDate(v, true, el.type==='date'?'Y-m-d':'d/m/Y'); }catch(e){}
  try{ if(window.jQuery&&jQuery.fn.datepicker&&jQuery(el).hasClass('hasDatepicker')) jQuery(el).datepicker('setDate', new Date(b.y,b.m-1,b.d)); }catch(e){}
}
/** Date de naissance en 3 listes (jour / mois / année) ou 3 petites cases JJ / MM / AAAA. */
function splitBirth(b){
  var n=0, done={d:0,m:0,y:0};
  inputs(true).forEach(function(el){
    var isSel=el.tagName==='SELECT'; if(!isSel&&!/^(text|number|tel)$/.test((el.type||'').toLowerCase())) return;
    var t=label(el), opts=isSel?[].map.call(el.options,function(o){return o.text.trim();}):[];
    var ml=+(el.maxLength>0?el.maxLength:0), ph=(el.placeholder||'').toLowerCase().trim();
    var day=/(^|[^a-z])(jour|day|jj|dd)([^a-z]|$)/.test(t)||ph==='jj'||ph==='dd'||(isSel&&opts.length>=29&&opts.length<=33&&/^\d{1,2}$/.test(opts[opts.length-1]));
    var mon=/(^|[^a-z])(mois|month|mm)([^a-z]|$)/.test(t)||ph==='mm'||(isSel&&opts.length>=12&&opts.length<=14&&opts.some(function(o){ return new RegExp('^('+MONTHS.join('|')+')','i').test(o); }));
    var yea=/(^|[^a-z])(ann[ée]e|year|aaaa|yyyy)([^a-z]|$)/.test(t)||ph==='aaaa'||ph==='yyyy'||(isSel&&opts.length>20&&opts.some(function(o){ return /^(19|20)\d\d$/.test(o); }));
    if(!(day||mon||yea)) return;
    if(!isSel && !(ml===2||ml===4||/^(jj|mm|aaaa|dd|yyyy)$/.test(ph))) return;
    if(yea&&!done.y){ if(isSel?pickOption(el,function(x,v){ return x===String(b.y)||v===String(b.y); }):(setVal(el,String(b.y)),true)){ n++; done.y=1; } }
    else if(mon&&!done.m){ if(isSel?pickOption(el,function(x,v){ return (/^\d+$/.test(v)&&+v===b.m)||+x===b.m||new RegExp('^'+MONTHS[b.m-1],'i').test(x); }):(setVal(el,('0'+b.m).slice(-2)),true)){ n++; done.m=1; } }
    else if(day&&!done.d){ if(isSel?pickOption(el,function(x,v){ return +x===b.d||(/^\d+$/.test(v)&&+v===b.d&&x!==''); }):(setVal(el,('0'+b.d).slice(-2)),true)){ n++; done.d=1; } }
  });
  return n;
}
function captcha(){
  var f=all('iframe').filter(function(i){ return /recaptcha|hcaptcha|turnstile|captcha|friendly/i.test(i.src||'')&&vis(i); });
  var inp=inputs().filter(function(e){ return /captcha|code de s[ée]curit|code affich|antispam|code ci-dessus|recopie/i.test(label(e)); });
  var widgets=all('.frc-captcha,.g-recaptcha,.h-captcha,.cf-turnstile,.altcha-popover,.altcha:not([data-display=invisible])').filter(vis);
  return {frames:f, inputs:inp, any:f.length+inp.length+widgets.length>0, widgets:widgets};
}
function captchaSolved(c){
  if(!c.any) return true;
  var tok=all('textarea[name="g-recaptcha-response"],textarea[name="h-captcha-response"],input[name="cf-turnstile-response"],input[name="frc-captcha-solution"],input[name="altcha"]');
  if(tok.length) return tok.some(function(t){ return (t.value||'').length>20 && !/^\.?(UNSTARTED|FETCHING|UNFINISHED)/.test(t.value); });
  if(c.inputs.length) return c.inputs.every(function(i){ return (i.value||'').length>=3; });
  return false;
}
// --- surlignage façon Optimizard
function css(doc){ doc=doc||document; if(doc.getElementById('opti-css')) return; var s=doc.createElement('style'); s.id='opti-css';
  s.textContent='@keyframes optiPulse{0%,100%{box-shadow:0 0 0 3px #5FD49A,0 0 0 7px rgba(95,212,154,.35)}50%{box-shadow:0 0 0 3px #0E7A51,0 0 0 13px rgba(95,212,154,0)}}.opti-glow{animation:optiPulse 1.1s ease-in-out infinite!important;border-radius:8px!important}';
  (doc.head||doc.documentElement).appendChild(s); }
function glow(list){ all('.opti-glow').forEach(function(e){e.classList.remove('opti-glow');}); list.forEach(function(e){ css(e.ownerDocument); e.classList.add('opti-glow'); }); if(list[0]) try{ list[0].scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){} return list.length; }
function find(re,exclude){ return clickables().filter(function(e){ var t=txt(e); return t.length>0&&t.length<60&&re.test(t)&&!(exclude&&exclude.test(t)); }); }
function emit(n,d){ try{ Opti.event(n, d==null?'':String(d)); }catch(e){} }
function realClick(el){ try{ el.scrollIntoView({block:'center'}); }catch(e){} var w=(el.ownerDocument&&el.ownerDocument.defaultView)||window; ['pointerdown','mousedown','pointerup','mouseup'].forEach(function(n){ try{ el.dispatchEvent(new w.MouseEvent(n,{bubbles:true,cancelable:true,view:w})); }catch(e){} }); el.click(); }
/** Case du jour d'un calendrier de l'Avent : élément cliquable dont le texte est le numéro du jour. */
function todayCase(){
  var page=(document.body&&document.body.innerText||'').slice(0,5000);
  if(!/(calendrier|case|avent)/i.test(page)) return null;
  var d=new Date().getDate(), re=new RegExp('^\\s*0?'+d+'\\s*(d[ée]c(\\.|embre)?)?\\s*$','i');
  var c=all('a,button,div,li,span,[role=button],td').filter(function(e){
    if(!vis(e)) return false; var t=(e.innerText||'').trim(); if(!re.test(t)) return false;
    var r=e.getBoundingClientRect(); var cur=getComputedStyle(e).cursor;
    return r.width>=24&&r.height>=24&&(cur==='pointer'||/^(A|BUTTON)$/.test(e.tagName)||e.onclick||e.getAttribute('role')==='button'||e.closest('a,button'));
  });
  c.sort(function(a,b){ var ra=a.getBoundingClientRect(), rb=b.getBoundingClientRect(); return rb.width*rb.height-ra.width*ra.height; });
  return c[0]||null;
}
function bestSubmit(){
  var sub=clickables().filter(function(e){ var t=txt(e); return t.length<90&&(SUBMIT.test(t)||e.type==='submit')&&!/r[eè]glement|cookies?|politique/i.test(t); });
  var no=sub.filter(function(e){ return NEWSLETTER_NO.test(txt(e)); });
  if(no.length) return no[0];
  var ok=sub.filter(function(e){ return !NEWSLETTER_YES.test(txt(e)); });
  return ok[ok.length-1]||null;
}
function pendingRules(){ return checks().filter(function(c){ return !c.on&&rulesText(c.text); }).map(function(c){ return c.tgt; }); }

var armed=null;
window.__opti = {
  /** Bannières cookies : refuse le non-essentiel quand c'est proposé, sinon accepte, pour dégager la page. */
  cookies: function(){
    var REF=/^(tout refuser|refuser|refuser tout|je refuse|continuer sans accepter|rejeter|tout rejeter|reject all|decline|non merci)/i, ACC=/^(tout accepter|accepter|accepter tout|accepter et (fermer|continuer)|j'accepte|ok pour moi|ok|d'accord|accept all|accept|agree|compris)/i;
    var ids=['#cookies-banner-decline-button','#didomi-notice-disagree-button','.didomi-continue-without-agreeing','#onetrust-reject-all-handler','#tarteaucitronAllDenied2','.cmplz-deny','#axeptio_btn_dismiss','#CybotCookiebotDialogBodyButtonDecline','#didomi-notice-agree-button','#onetrust-accept-btn-handler','#tarteaucitronPersonalize2','.cmplz-accept','#axeptio_btn_acceptAll','#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll'];
    for(var i=0;i<ids.length;i++){ var e=document.querySelector(ids[i]); if(e&&vis(e)){ realClick(e); return ids[i]; } }
    var boxes=all('[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],[id*=gdpr i],[class*=gdpr i],[id*=rgpd i],[class*=rgpd i],[aria-label*=cookie i]').filter(function(b){ return vis(b)&&/cookie|traceur|consentement/i.test(b.innerText||''); });
    for(var pass=0;pass<2;pass++) for(var j=0;j<boxes.length;j++){ var bs=[].slice.call(boxes[j].querySelectorAll('button,a,[role=button],input[type=button]')).filter(vis);
      for(var k=0;k<bs.length;k++){ var t=txt(bs[k]); if(t.length<40&&(pass===0?REF:ACC).test(t)){ realClick(bs[k]); return t; } } }
    var bt=clickables().filter(function(b){ var t=txt(b); if(t.length>40||!(REF.test(t)||ACC.test(t))) return false; var a=b.parentElement; for(var i=0;i<4&&a;i++,a=a.parentElement){ if(/cookie|traceur/i.test((a.innerText||'').slice(0,1500))&&(a.innerText||'').length<1500) return true; } return false; });
    var r=bt.filter(function(b){ return REF.test(txt(b)); })[0]||bt[0]; if(r){ realClick(r); return txt(r); }
    return '';
  },
  scan: function(){
    var pw=passwords(), ins=inputs(true).filter(function(e){ return !/hidden|submit|button|checkbox|radio|image|reset|file/.test((e.type||'').toLowerCase())&&!/captcha|recherche|search/i.test(label(e)); });
    var page=(document.body&&document.body.innerText||'').slice(0,6000);
    var mode='none', signupLinks=find(SIGNUP, /newsletter/i), tc=todayCase();
    if(DONE.test(page) && ins.length<2) mode='done';
    else if(pw.length>=2 || (pw.length===1 && SIGNUP.test(page.slice(0,1500)) && ins.length>=3)) mode='signup';
    else if(pw.length===1) mode='login';
    else if(ins.length>=2) mode='form';
    else if(ins.length===1 && ((ins[0].type||'')==='email'||/mail/.test(label(ins[0])))) mode='login';
    else if(tc) mode='calendar';
    else if(signupLinks.length && /(connect|compte|inscri|identifi)/i.test(page.slice(0,2500))) mode='gate';
    else if(find(PLAY, /r[eè]glement|newsletter/i).length) mode='play';
    var c=captcha();
    return JSON.stringify({mode:mode, pw:pw.length, fields:ins.length, signup:signupLinks.length, captcha:c.any, rules:pendingRules().length, overlay:all('.altcha-popover').filter(vis).length>0, armed:!!armed, host:location.host});
  },
  goSignup: function(click){ var l=find(SIGNUP, /newsletter/i); if(!l.length) return false; glow([l[0]]); if(click!==false) setTimeout(function(){ realClick(l[0]); },600); return true; },
  showPlay: function(click){ var p=find(PLAY, /r[eè]glement|newsletter/i).slice(0,1); glow(p); if(click&&p[0]) setTimeout(function(){ realClick(p[0]); },600); return p.length; },
  openCase: function(click){ var c=todayCase(); if(!c) return false; glow([c]); if(click) setTimeout(function(){ realClick(c); },600); return true; },
  login: function(){ var b=bestSubmit(); if(b){ glow([b]); setTimeout(function(){ realClick(b); },500); } return !!b; },
  fill: function(p, creds){
    var n=0, els=inputs(true), emailDone=false, b=birthParts(p.birth), birthDone=false, unchecked=0;
    if(b){ var k=splitBirth(b); if(k>=2){ n+=k; birthDone=true; } }
    for(var i=0;i<els.length;i++){
      var el=els[i], ty=(el.type||'').toLowerCase(), t=label(el);
      if(['hidden','submit','button','file','image','reset'].indexOf(ty)>=0) continue;
      if(ty==='checkbox') continue;
      if(ty==='password'){ if(creds&&creds.p&&!el.value){ setVal(el,creds.p); n++; } continue; }
      if(ty==='radio'){ if(!p.civ) continue; var tv=t+' '+(el.value||'').toLowerCase();
        var want=p.civ==='M'?/(^|\W)(m|mr|monsieur|homme|male|h)(\W|$)/:/(mme|madame|femme|female|(^|\W)f)(\W|$)/; if(want.test(tv)&&!el.checked){ realClick(el); n++; } continue; }
      if(el.tagName==='SELECT'){
        if(/civilit|titre|gender|sexe|genre|title/.test(t)&&p.civ&&!el.value){ if(pickOption(el,function(o){ return p.civ==='M'?/^(m\.?|mr\.?|monsieur|homme|h)$/.test(o):/(mme|madame|femme|^f$)/.test(o); })) n++; }
        continue; }
      if(/captcha|recherche|search/i.test(t)) continue;
      var key=null;
      if(ty==='email') key='email'; else if(ty==='tel') key='phone'; else if(ty==='date') key='birth';
      else for(var kk in MAP){ if(MAP[kk].some(function(r){ return r.test(t); })){ key=kk; break; } }
      if(el.readOnly && key!=='birth') continue;
      if(key==='birth'){ if(birthDone||!b) continue; if(el.value&&el.value.length>=8) { birthDone=true; continue; } setBirth(el,b); n++; birthDone=true; continue; }
      if(el.value) continue;
      if(key==='email' || (key===null && /confirm/.test(t) && emailDone)) { var v=(creds&&creds.l)||p.email; if(v){ setVal(el,v); n++; emailDone=true; } continue; }
      if(key==='username'){ var u=(creds&&creds.l)||p.email; if(u){ setVal(el, /mail/.test(t)?u:u.split('@')[0]); n++; } continue; }
      if(!key||!p[key]) continue;
      setVal(el,p[key]); n++;
    }
    checks().forEach(function(c){ if(c.on&&!rulesText(c.text)&&OPTIN.test(c.text)){ realClick(c.el); unchecked++; } });  // décoche les pubs pré-cochées
    // menus Angular Material (md-select) : civilité, magasin le plus proche du code postal…
    var mds=all('md-select').filter(vis).filter(function(ms){ return !ms.querySelector('.md-select-value:not(.md-select-placeholder) .md-text')&&ms.getAttribute('aria-disabled')!=='true'; });
    n+=mds.length;
    (function next(i){ if(i>=mds.length) return; var ms=mds[i];
      var t=((ms.getAttribute('aria-label')||'')+' '+(ms.getAttribute('name')||'')+' '+(ms.getAttribute('placeholder')||'')+' '+(ms.innerText||'')).toLowerCase();
      realClick(ms);
      setTimeout(function(){ var opts=all('md-option').filter(vis), pick=null;
        if(/civilit|titre|genre|sexe|gender/.test(t)){ if(p.civ) pick=opts.filter(function(x){ var v=(x.innerText||'').toLowerCase().trim(); return p.civ==='M'?/^(m\.?|mr\.?|monsieur|homme)$/.test(v):/^(mme|madame|femme|mlle)/.test(v); })[0]; }
        else if(p.zip&&/^\d{5}$/.test(p.zip)){ var best=1e9; opts.forEach(function(x){ var m=(x.innerText||'').match(/(^|\D)(\d{5})(\D|$)/); if(!m) return; var d=Math.abs(+m[2]-+p.zip)+(m[2].slice(0,2)===p.zip.slice(0,2)?0:100000); if(d<best){ best=d; pick=x; } }); }
        if(pick) realClick(pick); else { var bd=document.querySelector('md-backdrop,.md-select-backdrop'); if(bd) realClick(bd); ms.classList.add('opti-glow'); emit('missing', 1); }
        setTimeout(function(){ next(i+1); }, 400);
      }, 500);
    })(0);
    var boxes=pendingRules();
    var targets=boxes.slice();
    var c=captcha(); if(c.any) targets=targets.concat(c.frames.length?c.frames:(c.inputs.length?c.inputs:c.widgets.slice(0,1)));
    var sub=bestSubmit(); if(sub) targets.push(sub);
    glow(targets);
    return JSON.stringify({filled:n, boxes:boxes.length, captcha:c.any, submit:!!sub, unchecked:unchecked});
  },
  /** Mode auto : dès que les cases du règlement sont cochées (par l'utilisateur) et le captcha résolu, on valide. */
  arm: function(){
    if(armed) return true;
    armed=setInterval(function(){
      if(pendingRules().length) return;
      if(!captchaSolved(captcha())) return;
      clearInterval(armed); armed=null;
      var empty=inputs().filter(function(e){ return e.required&&!e.value&&!/checkbox|radio|hidden/.test(e.type); });
      if(empty.length){ glow(empty); emit('missing', empty.length); return; }
      var s=bestSubmit();
      if(s){ glow([]); emit('submitting', txt(s)); setTimeout(function(){ realClick(s); }, 300); }
    }, 600);
    return true;
  },
  disarm: function(){ if(armed){ clearInterval(armed); armed=null; } }
};
})();
