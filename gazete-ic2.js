(function(){ // ince tarih şeridi: büyük üst blok ekrandan çıkınca görünür
  var s=document.querySelector(".stick"),m=document.getElementById("mini");if(!s||!m)return;
  var $=function(x){return document.getElementById(x)},pick=$("pick");
  var yaz=function(){var kr=document.body.classList.contains("kurumda");$("mGz").classList.toggle("on",!kr);$("mKr").classList.toggle("on",kr);var o=pick.options[pick.selectedIndex];$("mTar").textContent=o?o.textContent:"";$("mPrev").disabled=$("prev").disabled;$("mNext").disabled=$("next").disabled;};
  var f=function(){var ac=s.getBoundingClientRect().bottom<0;if(ac)yaz();if(ac!==m.classList.contains("acik")){m.classList.toggle("acik",ac);m.setAttribute("aria-hidden",ac?"false":"true");m.querySelectorAll("button").forEach(function(b){b.tabIndex=ac?0:-1});}};
  var git=function(id){$(id).click();setTimeout(yaz,50);var c=$("content");window.scrollTo({top:c.getBoundingClientRect().top+window.scrollY-miniH()})};
  $("mPrev").onclick=function(){git("prev")};$("mNext").onclick=function(){git("next")};
  var sekGec=function(x){sekAc(x,true);yaz();}; // sekme değişince sayfanın başına çıkılır (büyük sekmeler görünür)
  $("mGz").onclick=function(){sekGec("gazete")};$("mKr").onclick=function(){sekGec("kurum")};
  $("mTar").onclick=function(){window.scrollTo({top:0,behavior:"smooth"})};
  window.addEventListener("scroll",f,{passive:true});f();
})();
