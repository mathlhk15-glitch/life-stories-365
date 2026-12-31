(function(){'use strict';
var S=window.STORIES||[],B=window.BUILD||{},BASE=S.length?S[S.length-1].n:0,$=function(i){return document.getElementById(i)},doc=document.documentElement;
var mem={};
function get(k,d){try{var v=localStorage.getItem('ms-'+k);return v?JSON.parse(v):d}catch(e){return k in mem?mem[k]:d}}
function put(k,v){mem[k]=v;try{localStorage.setItem('ms-'+k,JSON.stringify(v))}catch(e){}}
function link(s){return s.x?'read.html?n='+s.n:s.id+'.html'}
function thumb(s){return s.x?s.id+'.jpg':s.id+'s.jpg'}
/* 그림이 없는 새 글은 같은 주제의 그림을 빌려 온다 */
function lend(n,big){var s=S.filter(function(x){return x.n===n})[0]||{th:[],n:n},L=S.filter(function(x){return!x.x&&x.th.some(function(t){return s.th.indexOf(t)>=0})});if(!L.length)L=S.filter(function(x){return!x.x});return L[n*7%L.length].id+(big?'.jpg':'s.jpg')}
document.addEventListener('error',function(e){var i=e.target;if(i.tagName==='IMG'&&i.dataset.s&&!i._l){i._l=1;i.src=lend(+i.dataset.s,i.dataset.big)}},true);
function cut(s){return(s||'').split(/[,，·]/).map(function(x){return x.trim()}).filter(Boolean)}
/* 글 파일 한 개 읽기: 제목 줄들, ---, 본문 */
function parse(t,n){t=t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');var m=/^[ \t]*-{3,}[ \t]*$/m.exec(t);if(!m)return null;var d={};t.slice(0,m.index).split('\n').forEach(function(l){var k=/^\s*([^:：]+?)\s*[:：]\s*(.*?)\s*$/.exec(l);if(k)d[k[1].replace(/ /g,'')]=k[2]});var b=t.slice(m.index+m[0].length).trim();if(!d['제목']||!b)return null;
 var f=b.replace(/\n+/g,' ').replace(/([.?!])\s[\s\S]*$/,'$1');return{n:n,id:('00'+n).slice(-Math.max(3,String(n).length)),t:d['제목'],h:d['한줄소개']||(f.length<60?f:f.slice(0,56)+'…'),b:d['묶음']||'새로 들어온 이야기',o:d['뿌리']||'',q:d['새길문장']||'',th:cut(d['주제']),mo:cut(d['마음']),si:cut(d['상황']),m:Math.max(1,Math.round(b.replace(/\s/g,'').length/380)),body:b,x:1}}
function load(n){var id=('00'+n).slice(-Math.max(3,String(n).length));return fetch(id+'.txt',{cache:'no-cache'}).then(function(r){if(!r.ok)return null;return r.arrayBuffer().then(function(b){var t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){t=new TextDecoder('euc-kr').decode(b)}return parse(t,n)||{n:n,bad:1}})}).catch(function(){return null})}
var bad=[];
/* 041.txt, 042.txt … 를 차례로 찾아본다. 연달아 6개가 없으면 멈춘다 */
function extras(){if(!/^http/.test(location.protocol)||!window.fetch)return Promise.resolve([]);var out=[];bad=[];function go(from,k){var a=[];for(var i=0;i<k;i++)a.push(load(from+i));return Promise.all(a).then(function(L){var hit=false;L.forEach(function(s){if(!s)return;hit=true;s.bad?bad.push(s.n):out.push(s)});return hit&&from<3000?go(from+k,Math.min(60,k*2)):out})}
 return go(BASE+1,6).then(function(L){put('new',L);return L})}
function ready(cb){var done=false,fin=function(L){if(done)return;done=true;S=S.concat(L.filter(function(s){return HIDE.indexOf(s.n)<0}));cb()};extras().then(fin,function(){fin([])});setTimeout(function(){fin(get('new',[]))},3000)}
var HIDE=(window.SETTINGS&&window.SETTINGS['숨길번호'])||[];S=S.filter(function(s){return HIDE.indexOf(s.n)<0});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var tt;function toast(m){var t=document.querySelector('.toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2800)}
function copy(s,ok){function old(){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,s.length);var r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();toast(r?ok:'복사하지 못했습니다. 글을 길게 눌러 복사해 주세요.');return r}
 if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(s).then(function(){toast(ok)},old);old()}
function save(name,text){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
function row(s,ex){return'<a class="row" href="'+link(s)+'"><img data-s="'+s.n+'" src="'+thumb(s)+'" alt="" width="400" height="250" loading="lazy"><span><b>'+esc(s.t)+'</b><i>'+(ex||esc(s.h))+'</i></span></a>'}
function uniq(k){var o=[];S.forEach(function(s){s[k].forEach(function(x){if(o.indexOf(x)<0)o.push(x)})});return o}
var read=get('read',{}),fav=get('fav',{});

/* ---- 첫 화면 ---- */
if($('house'))ready(function(){
 document.querySelectorAll('.win').forEach(function(w){if(HIDE.indexOf(+w.dataset.n)>=0)w.remove()});
 S.forEach(function(s){if(!s.x)return;var f=[].filter.call(document.querySelectorAll('.floor'),function(f){return f.querySelector('h3').textContent===s.b})[0];
  if(!f){f=document.createElement('section');f.className='floor';f.id='f'+(document.querySelectorAll('.floor').length+1);f.innerHTML='<h3>'+esc(s.b)+'</h3><div class="wins"></div>';$('none').before(f);document.querySelector('.jump').insertAdjacentHTML('beforeend','<a href="#'+f.id+'">'+esc(s.b)+'</a>')}
  f.querySelector('.wins').insertAdjacentHTML('beforeend','<a class="win" data-n="'+s.n+'" href="'+link(s)+'"><span class="glass"><img data-s="'+s.n+'" src="'+thumb(s)+'" alt="" width="400" height="250" loading="lazy"></span><span class="wt">'+esc(s.t)+'</span></a>')});
 var now=new Date(),day=Math.round((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(2027,0,1))/864e5),cur;
 var show=function(s,lab){cur=s;$('tdate').textContent=lab;$('tt').textContent=s.t;$('thook').textContent=s.h;$('tmin').textContent=s.m+'분';$('tgo').href=$('tlink').href=link(s);var im=$('timg'),u=s.id+'.jpg';if(im.getAttribute('src')!==u){im.style.opacity=.2;im._l=0;im.dataset.s=s.n;im.dataset.big=1;im.onload=function(){im.style.opacity=1};im.src=u}};
 show(S[((day%S.length)+S.length)%S.length],(now.getMonth()+1)+'월 '+now.getDate()+'일 '+'일월화수목금토'[now.getDay()]+'요일의 이야기');
 $('other').onclick=function(){var p=S.filter(function(s){return s!==cur&&!read[s.n]});if(!p.length)p=S.filter(function(s){return s!==cur});if(p.length)show(p[Math.floor(Math.random()*p.length)],'우연히 만난 이야기')};
 var paint=function(){var c=0;document.querySelectorAll('.win').forEach(function(w){var n=w.dataset.n;w.classList.toggle('lit',!!read[n]);w.classList.toggle('fav',!!fav[n]);w.setAttribute('aria-label',w.querySelector('.wt').textContent+(read[n]?', 읽음':'')+(fav[n]?', 담아 둠':''));if(read[n])c++});
  $('lit').textContent=c?S.length+'개의 창 가운데 '+c+'개에 불이 켜졌습니다.'+(c>=S.length?' 온 집이 환합니다.':''):S.length+'개의 창이 있습니다. 한 편을 읽을 때마다 불이 하나씩 켜집니다.';
  var l=get('last',null),s=l&&S.filter(function(x){return x.n===l.n})[0],r=$('resume');if(s&&l.p>.04&&l.p<.93){r.hidden=false;r.innerHTML='읽던 이야기가 있어요. <a href="'+link(s)+'#back">'+esc(s.t)+' 이어 읽기</a>'}else r.hidden=true};
 var filt='all',apply=function(){var k=0;document.querySelectorAll('.win').forEach(function(w){var n=w.dataset.n,v=filt==='all'||(filt==='new'?!read[n]:!!fav[n]);w.hidden=!v;if(v)k++});document.querySelectorAll('.floor').forEach(function(f){f.hidden=!f.querySelector('.win:not([hidden])')});$('none').hidden=k>0;$('none').textContent=filt==='fav'?'아직 담아 둔 이야기가 없습니다. 이야기 끝의 ‘담아 두기’를 누르면 여기에 모입니다.':'모든 이야기를 읽으셨습니다.'};
 paint();window.addEventListener('pageshow',function(e){if(e.persisted){read=get('read',{});fav=get('fav',{});paint();apply()}});
 $('seg').onclick=function(e){var b=e.target.closest('button');if(!b)return;filt=b.dataset.f;this.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});apply()};
 var fe=$('feels');uniq('mo').forEach(function(m){var b=document.createElement('button');b.type='button';b.textContent=m;b.setAttribute('aria-pressed','false');b.onclick=function(){fe.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
   var L=S.filter(function(s){return s.mo.indexOf(m)>=0}),k=b._k||0;L=L.slice(k).concat(L.slice(0,k));L.sort(function(a,c){return(read[a.n]?1:0)-(read[c.n]?1:0)});b._k=((b._k||0)+3)%Math.max(1,L.length);$('moodout').innerHTML=L.slice(0,3).map(function(s){return row(s)}).join('')};fe.appendChild(b)});
 [['si','si'],['th','th']].forEach(function(p){uniq(p[1]).forEach(function(x){$(p[0]).add(new Option(x,x))})});
 S.map(function(s){return s.m}).filter(function(x,i,a){return a.indexOf(x)===i}).sort(function(a,b){return a-b}).slice(0,-1).forEach(function(m){$('len').add(new Option(m+'분 이하',m))});
 if($('len').length<2)$('len').parentNode.hidden=true;
 var loading=false,need=function(cb){if(window.BODIES)return cb();if(loading)return;loading=true;var c=document.createElement('script');c.src='search.js?v='+encodeURIComponent(B.at||'');c.onload=cb;c.onerror=function(){window.BODIES={};cb()};document.body.appendChild(c)};
 var find=function(){var q=$('q').value.trim().toLowerCase(),si=$('si').value,th=$('th').value,len=+$('len').value;if(!q&&!si&&!th&&!len){$('fout').innerHTML='';$('fcount').textContent='';return}
  if(q&&!window.BODIES){need(find);return}
  var ws=q.split(/\s+/).filter(Boolean),L=[];S.forEach(function(s){if(si&&s.si.indexOf(si)<0||th&&s.th.indexOf(th)<0||len&&s.m>len)return;var bd=s.body||(window.BODIES||{})[s.n]||'',hay=(s.t+' '+s.h+' '+s.th.join(' ')+' '+bd).toLowerCase();if(!ws.every(function(w){return hay.indexOf(w)>=0}))return;
   var ex='',i=ws.length?bd.toLowerCase().indexOf(ws[0]):-1;if(i>=0){var a=Math.max(0,i-22);ex=(a?'…':'')+esc(bd.slice(a,i))+'<mark>'+esc(bd.substr(i,ws[0].length))+'</mark>'+esc(bd.substr(i+ws[0].length,34))+'…'}L.push([s.t.toLowerCase().indexOf(ws[0]||'\u0000')>=0?0:1,s,ex])});
  L.sort(function(a,b){return a[0]-b[0]||a[1].n-b[1].n});$('fcount').textContent=L.length?L.length+'편을 찾았습니다.':'맞는 이야기가 없습니다. 낱말을 짧게 줄이거나 조건을 하나 풀어 보세요.';$('fout').innerHTML=L.map(function(x){return row(x[1],x[2])}).join('')};
 var ft;$('q').oninput=function(){clearTimeout(ft);ft=setTimeout(find,180)};['si','th','len'].forEach(function(i){$(i).onchange=find});
});

/* ---- 읽기 ---- */
var st=document.querySelector('.story');
function fill(s){document.title=s.t+' — '+document.querySelector('.fn').textContent;st.dataset.n=s.n;st.dataset.id=s.id;st.querySelector('h1').textContent=document.querySelector('.now').textContent=s.t;$('part').textContent=s.b;st.querySelector('.origin').textContent=s.o;$('mins').textContent=s.n+'번째 이야기, 읽는 데 약 '+s.m+'분';$('quote').textContent=$('pq').textContent=s.q;$('line').hidden=$('card').hidden=!s.q;
 $('body').innerHTML=s.body.split(/\n[ \t]*\n/).filter(function(x){return x.trim()}).map(function(x){return'<p>'+esc(x.trim()).replace(/\n/g,'<br>')+'</p>'}).join('')}
function side(n){/* 새 글이 들어오면 앞뒤 이야기를 다시 잇는다 */
 var i=S.map(function(s){return s.n}).indexOf(n);if(i<0)return;var p=S[i-1],q=S[i+1],me=S[i];$('pn').innerHTML=(p?'<a class="pv" href="'+link(p)+'"><i>앞 이야기</i><b>'+esc(p.t)+'</b></a>':'<span></span>')+(q?'<a class="nx" href="'+link(q)+'"><i>다음 이야기</i><b>'+esc(q.t)+'</b></a>':'<a class="nx" href="index.html#house"><i>마지막 이야기입니다</i><b>이야기 집으로</b></a>');
 if(!$('rel').children.length)$('rel').innerHTML=S.filter(function(s){return s!==me&&s!==p&&s!==q}).map(function(s){return[s.th.filter(function(t){return me.th.indexOf(t)>=0}).length*2+s.mo.filter(function(t){return me.mo.indexOf(t)>=0}).length,s]}).sort(function(a,b){return b[0]-a[0]}).slice(0,3).map(function(x){return row(x[1])}).join('')}
if(st){
 if(+st.dataset.n){reader();ready(function(){side(+st.dataset.n)});
  /* 저장소의 글 파일을 고쳤으면 고친 글을 보여 준다 */
  if(/^http/.test(location.protocol)&&window.fetch)load(+st.dataset.n).then(function(s){if(!s||s.bad)return;var w=[].map.call($('body').children,function(p){return p.innerHTML.replace(/<br>/g,'\n')}).join('\n\n');if(w!==esc(s.body).replace(/&quot;/g,'"').replace(/\n[ \t]*\n+/g,'\n\n')||s.t!==st.querySelector('h1').textContent||s.q!==$('quote').textContent)fill(s)})}
 else{var want=+(/[?&]n=(\d+)/.exec(location.search)||[])[1],P0=$('paint');ready(function(){var s=S.filter(function(x){return x.n===want})[0];if(!s||!s.body){if(s)location.replace(link(s));else{st.querySelector('h1').textContent='이야기를 찾지 못했습니다';$('body').innerHTML='<p>아직 올라오지 않았거나 번호가 바뀐 이야기입니다. <a href="index.html#house">이야기 집</a>에서 골라 보세요.</p>'}return}P0.dataset.s=s.n;P0.dataset.big=1;P0.src=s.id+'.jpg';fill(s);document.querySelector('meta[name=description]').content=s.h;reader();side(s.n)})}
}
function reader(){
 var n=+st.dataset.n,id=st.dataset.id,body=$('body'),set=get('set',{}),T=function(){return st.querySelector('h1').textContent},here=location.href.split('#')[0],ready=false;
 var look=function(){set.size=set.size||20;doc.style.setProperty('--fs',set.size+'px');set.theme?doc.dataset.theme=set.theme:delete doc.dataset.theme;set.face?doc.dataset.face=set.face:delete doc.dataset.face;$('fsz').textContent=set.size;
  $('set').querySelectorAll('button').forEach(function(b){var d=b.dataset;if('theme'in d)b.setAttribute('aria-pressed',(set.theme||'')===d.theme);if('face'in d)b.setAttribute('aria-pressed',(set.face||'')===d.face);if(d.rate)b.setAttribute('aria-pressed',+d.rate===(set.rate||1))})};look();
 $('setb').onclick=function(){var o=$('set').hidden;$('set').hidden=!o;this.setAttribute('aria-expanded',o)};
 document.addEventListener('click',function(e){if(!$('set').hidden&&!e.target.closest('.set,#setb')){$('set').hidden=true;$('setb').setAttribute('aria-expanded',false)}});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('set').hidden){$('set').hidden=true;$('setb').setAttribute('aria-expanded',false);$('setb').focus()}});
 $('set').onclick=function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;if(d.s)set.size=Math.min(32,Math.max(16,set.size+2*d.s));if('theme'in d)set.theme=d.theme;if('face'in d)set.face=d.face;if(d.rate){set.rate=+d.rate;if(on>=0)speak(on)}look();put('set',set)};
 var prog=function(){var r=body.getBoundingClientRect();return Math.min(1,Math.max(0,(innerHeight*.75-r.top)/r.height))};
 var done=function(){if(!read[n]){read=get('read',{});read[n]=Date.now();put('read',read);toast('이야기 집의 창 하나에 불이 켜졌습니다.')}};
 var last=get('last',null),bk=$('back');if(last&&last.n===n&&last.p>.04&&last.p<.93){var go=function(){var r=body.getBoundingClientRect();scrollTo(0,scrollY+r.top+r.height*last.p-innerHeight*.75);bk.hidden=true};bk.hidden=false;bk.onclick=go;if(location.hash==='#back')setTimeout(go,250)}
 var tick;addEventListener('scroll',function(){if(tick)return;tick=requestAnimationFrame(function(){tick=0;var p=prog();$('prog').style.transform='scaleX('+p+')';if(p>.04)ready=true;if(ready){put('last',{n:n,p:p});if(p>=.985)done()}})},{passive:true});
 $('line').addEventListener('toggle',function(){if(this.open)done()});
 var fb=$('fav'),fs=function(){fb.setAttribute('aria-pressed',!!fav[n]);fb.textContent=fav[n]?'담아 두었습니다':'담아 두기'};fs();fb.onclick=function(){fav=get('fav',{});if(fav[n])delete fav[n];else fav[n]=1;put('fav',fav);fs()};
 var txt=function(){var title=T(),org=st.querySelector('.origin').textContent,quote=$('quote').textContent.trim();return title+'\n'+(org?org+'\n':'')+'\n'+[].map.call(body.children,function(p){return p.innerText}).join('\n\n')+(quote?'\n\n― '+quote:'')};
 $('copy').onclick=function(){copy(txt()+'\n\n'+here,'전문을 복사했습니다. 대화방에 붙여 넣으세요.')};
 var hook=document.querySelector('meta[name=description]').content;
 $('link').onclick=function(){var title=T(),m='「'+title+'」\n'+hook;if(navigator.share)navigator.share({title:title,text:m,url:here}).catch(function(e){if(e.name!=='AbortError')copy(m+'\n'+here,'소개 글과 주소를 복사했습니다.')});else copy(m+'\n'+here,'소개 글과 주소를 복사했습니다.')};
 $('print').onclick=function(){print()};var was;addEventListener('beforeprint',function(){was=$('line').open;$('line').open=true});addEventListener('afterprint',function(){$('line').open=was});
 $('card').onclick=function(){var title=T(),quote=$('quote').textContent.trim(),im=new Image();im.onerror=function(){toast('그림을 불러오지 못했습니다.')};im.onload=function(){var go=function(){
   var c=document.createElement('canvas'),x=c.getContext('2d'),W=1080,H=1350;c.width=W;c.height=H;x.fillStyle='#24385a';x.fillRect(0,0,W,H);x.drawImage(im,0,0,1200,750,0,0,W,675);x.fillStyle='#f4b740';x.fillRect(0,675,W,8);
   var fz=54,L;do{x.font='700 '+fz+'px "Gowun Batang","Noto Serif KR",serif';L=[];var l='';quote.split(' ').forEach(function(w){var k=l?l+' '+w:w;if(x.measureText(k).width>900&&l){L.push(l);l=w}else l=k});L.push(l);fz-=3}while(L.length*fz*1.6>430&&fz>28);fz+=3;
   x.fillStyle='#fff';x.textBaseline='middle';var y=683+(H-683-110)/2-(L.length-1)*fz*.8;L.forEach(function(t,i){x.fillText(t,90,y+i*fz*1.6)});x.font='400 32px Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';x.fillStyle='#ffe2a0';x.fillText('「'+title+'」',80,H-78);
   try{var u=c.toDataURL('image/jpeg',.92);$('cimg').src=$('cdl').href=u;var d=$('dlg');d.showModal?d.showModal():d.setAttribute('open','')}catch(e){toast('카드는 인터넷에 올린 뒤에 만들 수 있습니다.')}};
   document.fonts&&document.fonts.load?Promise.race([document.fonts.load('700 50px "Gowun Batang"',quote),new Promise(function(r){setTimeout(r,1500)})]).then(go,go):go()};im.src=$('paint').currentSrc||$('paint').src};
 $('cx').onclick=function(){var d=$('dlg');d.close?d.close():d.removeAttribute('open')};
 /* 소리로 듣기 */
 var on=-1,run=0,sy=window.speechSynthesis,P=body.children,tb=$('tts');
 var mark=function(){[].forEach.call(P,function(p,i){p.classList.toggle('on',i===on)});tb.textContent=on>=0?'멈춤':'듣기';tb.setAttribute('aria-pressed',on>=0)};
 var stop=function(){run++;on=-1;sy.cancel();mark()};
 var speak=function(i){var my=++run;sy.cancel();if(i>=P.length){on=-1;mark();return}on=i;mark();var r=P[i].getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)P[i].scrollIntoView({block:'center'});
  var parts=P[i].innerText.match(/[^.?!…]+[.?!…”’]*\s*/g)||[P[i].innerText],k=0,nx=function(){if(my!==run)return;if(k>=parts.length){speak(i+1);return}var u=new SpeechSynthesisUtterance(parts[k++]);u.lang='ko-KR';u.rate=set.rate||1;var v=sy.getVoices().filter(function(v){return/^ko/i.test(v.lang)})[0];if(v)u.voice=v;u.onend=nx;u.onerror=function(e){if(my===run&&e.error!=='interrupted'&&e.error!=='canceled'){stop();toast('이 브라우저에서는 소리로 들을 수 없습니다. 크롬이나 사파리에서 열어 주세요.')}};window._u=u;sy.speak(u)};nx()};
 if(sy&&window.SpeechSynthesisUtterance){tb.hidden=false;tb.onclick=function(){if(on>=0){stop();return}var i=0;while(i<P.length-1&&P[i].getBoundingClientRect().bottom<90)i++;speak(i)};addEventListener('pagehide',function(){sy.cancel()})}
}

/* ---- 새 이야기 넣기 ---- */
if($('a-t'))ready(function(){
 var h=/^([^.]+)\.github\.io$/.exec(location.hostname);if(h)B.repo=h[1]+'/'+(location.pathname.split('/')[1]||location.hostname);B.warn=bad.map(function(n){return n+'번 파일: 제목 줄이나 --- 줄이 없어 보이지 않습니다.'});
 var next=S.concat(bad.map(function(n){return{n:n}})).reduce(function(m,s){return Math.max(m,s.n)},BASE)+1,v=function(i){return $('a-'+i).value.trim()};$('a-n').value=next;
 $('stat').textContent='지금 '+S.length+'편이 있습니다.'+(B.warn&&B.warn.length?'\n확인이 필요한 파일이 있습니다.\n'+B.warn.join('\n'):'');
 S.map(function(s){return s.b}).filter(function(x,i,a){return a.indexOf(x)===i}).forEach(function(b){$('parts').appendChild(new Option(b,b))});
 ['th','mo','si'].forEach(function(k){$('a-'+k).innerHTML=uniq(k).map(function(x){return'<label><input type="checkbox" value="'+esc(x)+'">'+esc(x)+'</label>'}).join('')});
 var name=function(){return('00'+(+v('n')||next)).slice(-Math.max(3,String(+v('n')||next).length))},one=function(s){return s.replace(/\s*\n\s*/g,' ')};
 var pick=function(k){return[].map.call($('a-'+k).querySelectorAll(':checked'),function(c){return c.value}).join(', ')};
 var file=function(){return'제목: '+one(v('t'))+'\n묶음: '+v('p')+'\n뿌리: '+v('o')+'\n한줄소개: '+v('h')+'\n주제: '+pick('th')+'\n마음: '+pick('mo')+'\n상황: '+pick('si')+'\n새길문장: '+v('q')+'\n---\n'+$('a-b').value.trim()+'\n'};
 var ok=function(){var m=!v('t')?'t':!v('b')?'b':'';if(m){toast(m==='t'?'제목을 적어 주세요.':'본문을 넣어 주세요.');$('a-'+m).focus();return false}if(S.some(function(s){return s.n===+v('n')})){toast(v('n')+'번은 이미 있는 이야기입니다. 다른 번호를 적어 주세요.');$('a-n').focus();return false}return true};
 var gh='https://github.com/'+B.repo+'/',an=function(){$('artn').textContent=name()+'.jpg'};an();$('a-n').oninput=an;$('artl').href=gh+'upload/'+B.branch;
 $('go').onclick=function(){if(!ok())return;var t=file(),u=gh+'new/'+B.branch+'?filename='+encodeURIComponent(name()+'.txt'),f=u+'&value='+encodeURIComponent(t);copy(t,'복사했습니다. 열린 화면에 붙여 넣으세요.');window.open(f.length<6000?f:u,'_blank')};
 $('dl').onclick=function(){if(ok())save(name()+'.txt',file())};
 $('ai').textContent='아래 원고를 이 형식의 텍스트로 정리해 줘. 본문은 한 글자도 줄이거나 고치지 말고, 문단 사이는 한 줄 비워 줘. 한줄소개에는 결말을 밝히지 마.\n\n제목: \n묶음: (다음 중 하나 또는 새 이름) '+S.map(function(s){return s.b}).filter(function(x,i,a){return a.indexOf(x)===i}).join(' / ')+'\n뿌리: (원작이나 출처, 모르면 작자 미상)\n한줄소개: \n주제: (1~2개) '+uniq('th').join(', ')+'\n마음: (1~2개) '+uniq('mo').join(', ')+'\n상황: (1~3개) '+uniq('si').join(', ')+'\n새길문장: \n---\n(본문 전체)';
 $('aic').onclick=function(){copy($('ai').textContent,'문구를 복사했습니다.')};
});
})();
