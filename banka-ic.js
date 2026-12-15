(function(){var s=document.querySelector(".stick"),m=document.getElementById("mini");if(!s||!m)return;var on=false;
var f=function(){var alt=s.getBoundingClientRect().bottom;var yeni=alt<40;if(yeni!==on){on=yeni;m.classList.toggle("on",on);if(!on&&typeof menuAc==="function")menuAc(false);}document.documentElement.style.setProperty("--stickH",on?m.offsetHeight+"px":"0px");};
window.addEventListener("scroll",f,{passive:true});window.addEventListener("resize",f);f();
var h=function(){document.documentElement.style.setProperty("--miniH",m.offsetHeight+"px")};h();if(window.ResizeObserver)new ResizeObserver(h).observe(m);})();
