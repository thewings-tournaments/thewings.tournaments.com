(function(){
"use strict";
if(!document.body||!document.body.classList.contains("tournaments-page"))return;
var targets=document.querySelectorAll(
 ".tournament-hero-copy,.tournament-live-panel,.tournament-stats-grid > div,.tournament-stats-tag,.tournament-board-heading,.tournament-card,.tournament-payment-note"
);
if(!targets.length)return;
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduced||!("IntersectionObserver" in window)){
 targets.forEach(function(el){el.classList.add("tournament-reveal","is-visible");});
 return;
}
var observer=new IntersectionObserver(function(entries){
 entries.forEach(function(entry){
  if(!entry.isIntersecting)return;
  entry.target.classList.add("is-visible");
  observer.unobserve(entry.target);
 });
},{threshold:0.12,rootMargin:"0px 0px -35px 0px"});
targets.forEach(function(el,index){
 el.classList.add("tournament-reveal");
 el.style.setProperty("--tournament-delay",String((index%4)*55)+"ms");
 observer.observe(el);
});
})();