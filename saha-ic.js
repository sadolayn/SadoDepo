(function(){
var $=function(i){return document.getElementById(i)},esc=Ortak.esc;
var sade=function(t){return String(t).toLocaleLowerCase("tr").replace(/[çğıöşüâî]/g,function(h){return{ç:"c",ğ:"g",ı:"i",ö:"o",ş:"s",ü:"u",â:"a",î:"i"}[h]})};
var S={il:"",ilce:""},LISTE=[],g="san",r=3000,konum=null;
try{var v=JSON.parse(localStorage.getItem("bolgem")||"null");if(v&&typeof v==="object"){S.il=v.il||"";S.ilce=v.ilce||""}}catch(e){}
try{var k=+localStorage.getItem("sSahaCap");if(k)r=k;var gg=localStorage.getItem("sSahaGrup");if(gg==="san"||gg==="tar")g=gg}catch(e){}
function sakla(){try{var v=JSON.parse(localStorage.getItem("bolgem")||"{}")||{};v.il=S.il;v.ilce=S.ilce;v.elle="";localStorage.setItem("bolgem",JSON.stringify(v))}catch(e){}}
/* [simge, ad, tür, arama, etiket, sınıf, açıklama]  tür: rehber = OSB sitelerindeki firma listesi (il gerekir), harita = Google Haritalar */
var G={
 san:[["📋","OSB firma rehberi","rehber","organize sanayi","Rehber","lst","unvan · sektör · iletişim"],
      ["🏭","OSB'deki firmalar","harita","OSB fabrika","Sanayi","ust","bölgedeki fabrikalar haritada"],
      ["⚙️","Fabrika & üretim","harita","fabrika","Sanayi","ust","üreticiler ve atölyeler"],
      ["🌍","İhracatçılar","harita","ihracat firması","Dış ticaret","ust","yurt dışına satan firmalar"],
      ["🚢","İthalatçılar","harita","ithalat firması","Dış ticaret","ust","yurt dışından alan firmalar"],
      ["🛃","Gümrük müşavirleri","harita","gümrük müşaviri","Hizmet","tr","dış ticaret işlemleri"],
      ["🚚","Lojistik","harita","lojistik nakliye firması","Hizmet","kb","nakliye ve depo"],
      ["📦","Toptan & distribütör","harita","distribütör toptan","Ticaret","kb","toptancılar ve dağıtıcılar"],
      ["🚘","Oto bayi","harita","otomobil bayi","Ticaret","kb","satış ve servis"]],
 tar:[["📋","Tarım OSB firma rehberi","rehber","tarıma dayalı","Rehber","lst","sera · hayvancılık · gıda"],
      ["🌾","Ziraat odası","harita","ziraat odası","Kurum","tr","üreticilerin buluşma noktası"],
      ["🐄","Hayvancılık & süt","harita","süt çiftliği","Üretici","tr","çiftlikler ve süt üreticileri"],
      ["🌱","Sera & fidan","harita","sera","Üretici","tr","seralar ve fidanlıklar"],
      ["🚜","Tarım makineleri","harita","tarım makineleri bayi","Ticaret","kb","traktör ve ekipman"],
      ["🧪","Gübre & zirai ilaç","harita","zirai ilaç bayi","Ticaret","kb","tarım girdileri"],
      ["🏪","Hal & komisyoncu","harita","sebze meyve hali","Ticaret","kb","sebze-meyve ticareti"],
      ["🫒","Gıda işleme","harita","gıda üretim tesisi","Sanayi","ust","gıda fabrikaları"]]};
var ZOOM={1000:15,3000:13,5000:12,10000:11};
function deEk(ad){var k=ad.toLocaleLowerCase("tr"),v=(k.match(/[aeıioöuü]/g)||["e"]).pop();return ad+"'"+(/[çfhkpsşt]$/.test(k)?"t":"d")+(/[aıou]/.test(v)?"a":"e")}
function yerMetin(){var c=S.ilce&&S.ilce!=="Merkez"?S.ilce:"";return(c?c+" ":"")+S.il}
function url(x){
  if(x[2]==="rehber")return S.il?"#osb":null;
  if(konum)return"https://www.google.com/maps/search/"+encodeURIComponent(x[3])+"/@"+konum[0].toFixed(5)+","+konum[1].toFixed(5)+","+ZOOM[r]+"z";
  if(S.il)return"https://www.google.com/maps/search/"+encodeURIComponent(x[3]+" "+yerMetin());
  return null;
}
function ciz(){
  if(typeof cizOsb==="function")setTimeout(cizOsb,0);
  var var_=!!S.il;$("secili").hidden=!var_;$("yerSec").hidden=var_;if(var_)$("yerAd").textContent=(S.ilce&&S.ilce!=="Merkez"?S.ilce+" · ":"")+S.il;
  $("capK").hidden=!konum;$("konumBtn").classList.toggle("on",!!konum);$("konumBtn").textContent=konum?"📍 Konum açık":"📍 Konumumu kullan";
  document.querySelectorAll("#capK button").forEach(function(b){var on=+b.dataset.r===r;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)});
  document.querySelectorAll(".sek2 button").forEach(function(b){var on=b.dataset.g===g;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
  $("yknSek").innerHTML=G[g].map(function(x,i){var u=url(x);
    return'<a class="'+(x[2]==="rehber"?"rh ":"")+(u?"":"pas")+'" href="'+esc(u||"#")+'"'+(x[2]==="rehber"?' data-rh="1"':' target="_blank" rel="noopener"')+' style="animation-delay:'+(i*.03)+'s"><span class="sg '+x[5]+'">'+x[4]+'</span><span class="e">'+x[0]+'</span><span class="t">'+x[1]+'</span><span class="f">'+x[6]+"</span></a>"}).join("");
  $("not").textContent=!S.il&&!konum?"Başlamak için bölgeni seç ya da konumunu kullan.":
    (S.il?"📋 Firma rehberi "+deEk(S.il)+"ki OSB'leri tek tek listeler; her birinin kendi sitesindeki firma listesini açar. Her OSB liste yayımlamıyor; bulamazsan haritaya bak. ":"📋 Firma rehberi için bölgeni seç. ")+(konum?"Harita kutuları bulunduğun yerin çevresinde arar.":"Harita kutuları "+yerMetin().replace(" "+S.il,", "+S.il)+" içinde arar; sahadaysan konumunu kullan.");
}

var OSB=null,acik=false;
var DUR={a:"altyapı hazırlanıyor",k:"kamulaştırma yapılıyor",p:"planlama aşamasında"};
function osbAd(a){return /OSB/i.test(a)?a:a+" OSB"}
function cizOsb(){
  var P=$("osbP");if(!acik||!S.il){P.hidden=true;return}
  P.hidden=false;
  if(!OSB){P.innerHTML='<p class="k">Liste yükleniyor…</p>';fetch("data/osb.json").then(function(r){return r.json()}).then(function(j){OSB=j;cizOsb()}).catch(function(){P.innerHTML='<p class="k">Liste yüklenemedi, sonra tekrar dene.</p>'});return}
  var tar=g==="tar",L=(OSB.iller[S.il]||[]).filter(function(o){return tar?o.t:!o.t});
  var ic=S.ilce&&S.ilce!=="Merkez"?sade(S.ilce):"";
  L=L.map(function(o){return{o:o,sen:!!ic&&sade(o.a).indexOf(ic)>=0}}).sort(function(a,b){return(b.sen-a.sen)||((a.o.d==="f"?0:1)-(b.o.d==="f"?0:1))});
  var h='<h5>'+(tar?"🌾 Tarım OSB'leri":"🏭 OSB'ler")+" · "+esc(S.il)+'<button type="button" id="osbK" aria-label="Kapat">✕</button></h5><p class="k">'+L.length+" bölge · Kaynak: OSBÜK listesi. Firma listesi, OSB'nin kendi sitesinde arar.</p>";
  if(!L.length)h+='<p class="k">'+esc(deEk(S.il))+(tar?" tarıma dayalı OSB görünmüyor. Sanayi sekmesindeki OSB'lere bak.":" OSB görünmüyor.")+"</p>";
  h+=L.map(function(x){var o=x.o,ad=osbAd(o.a),q=encodeURIComponent(o.a.replace(/\(.*?\)/g,"").trim()+" OSB "+S.il);
    var fl=o.w?'<a class="fl" href="https://www.google.com/search?hl=tr&q='+encodeURIComponent("site:"+o.w+" (firmalar OR firma OR katılımcılar OR katılımcı)")+'" target="_blank" rel="noopener">📋 Firmalar</a>':"";
    var alt=o.d!=="f"?DUR[o.d]:o.w?o.w:"kendi sitesi yok";
    return'<div class="osbR'+(x.sen?" sen":"")+'"><div class="ad">'+esc(ad)+'<small class="'+(o.d==="f"?"":"yk")+'">'+esc(alt)+'</small></div>'+fl+'<a href="https://www.google.com/maps/search/'+q+'" target="_blank" rel="noopener">🗺️ Harita</a></div>'}).join("");
  P.innerHTML=h;$("osbK").onclick=function(){acik=false;cizOsb()};
}
$("yknSek").addEventListener("click",function(e){var t=e.target.closest("a[href]");if(t&&window.Rapor)Rapor.bolum("saha-"+(t.dataset.rh?"rehber":"harita"));var a=e.target.closest("a[data-rh]");if(!a)return;e.preventDefault();if(a.classList.contains("pas"))return;acik=true;cizOsb();setTimeout(function(){var P=$("osbP");if(P.hidden)return;window.scrollTo({top:P.getBoundingClientRect().top+window.scrollY-14,behavior:"smooth"});P.classList.remove("parla");void P.offsetWidth;P.classList.add("parla")},60)});
fetch("data/ililce.json").then(function(r){return r.json()}).then(function(j){Object.keys(j).forEach(function(il){LISTE.push({il:il,ilce:"",s:sade(il)});j[il].forEach(function(c){LISTE.push({il:il,ilce:c,s:sade(c)})})})}).catch(function(){});
$("yaz").addEventListener("input",function(){var q=sade(this.value.trim());if(q.length<2){$("oner").hidden=true;return}
  var b=LISTE.filter(function(x){return x.s.indexOf(q)===0}).slice(0,8);
  $("oner").innerHTML=b.length?b.map(function(x){return'<button type="button" data-i="'+LISTE.indexOf(x)+'">'+esc(x.ilce||x.il)+"<small>"+(x.ilce?esc(x.il):"il geneli")+"</small></button>"}).join(""):'<button type="button" disabled>Bulunamadı</button>';
  $("oner").hidden=false});
$("oner").addEventListener("click",function(e){var b=e.target.closest("button[data-i]");if(!b)return;var x=LISTE[+b.dataset.i];S.il=x.il;S.ilce=x.ilce;$("yaz").value="";$("oner").hidden=true;sakla();ciz()});
$("sil").onclick=function(){S.il="";S.ilce="";ciz();setTimeout(function(){$("yaz").focus()},50)};
document.querySelectorAll(".sek2 button").forEach(function(b){b.onclick=function(){g=b.dataset.g;try{localStorage.setItem("sSahaGrup",g)}catch(e){}ciz()}});
document.querySelectorAll("#capK button").forEach(function(b){b.setAttribute("role","radio");b.onclick=function(){r=+b.dataset.r;try{localStorage.setItem("sSahaCap",r)}catch(e){}ciz()}});
/* Konum açılınca bölgeyi de bulunduğun il/ilçeye çevir (OpenStreetMap). Koordinat kaydedilmez, yalnızca il/ilçe. */
function yerBul(k){
  $("yknDurum").textContent="bölgen bulunuyor…";
  fetch("https://nominatim.openstreetmap.org/reverse?lat="+k[0]+"&lon="+k[1]+"&format=json&accept-language=tr&zoom=10").then(function(r){return r.json()}).then(function(j){
    var a=(j&&j.address)||{},il=a.province||a.state||"",ilce=a.town||a.county||a.city_district||a.district||a.city||"";
    var x=LISTE.filter(function(y){return !y.ilce&&y.s===sade(il)})[0];
    if(!x){$("yknDurum").textContent="";return}
    var c=ilce&&sade(ilce)!==x.s?LISTE.filter(function(y){return y.il===x.il&&y.ilce&&y.s===sade(ilce)})[0]:null;
    S.il=x.il;S.ilce=c?c.ilce:"";sakla();$("yknDurum").textContent="";ciz();
  }).catch(function(){$("yknDurum").textContent=""});
}
$("konumBtn").onclick=function(){if(konum){konum=null;ciz();return}
  if(!navigator.geolocation){$("yknDurum").textContent="konum desteklenmiyor";return}
  $("yknDurum").textContent="konum alınıyor…";
  navigator.geolocation.getCurrentPosition(function(p){konum=[p.coords.latitude,p.coords.longitude];$("yknDurum").textContent="";ciz();yerBul(konum)},
    function(){$("yknDurum").textContent="konum izni verilmedi"},{enableHighAccuracy:false,timeout:10000,maximumAge:300000})};
ciz();
})();
