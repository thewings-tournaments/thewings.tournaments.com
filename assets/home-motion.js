(function(){
"use strict";
var body=document.body;
if(!body||!body.classList.contains("home-page"))return;
var targets=document.querySelectorAll("#main > .section, .event-row");
if(!targets.length)return;
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduced||!("IntersectionObserver" in window)){
 targets.forEach(function(el){el.classList.add("home-reveal","is-visible");});
 return;
}
var observer=new IntersectionObserver(function(entries){
 entries.forEach(function(entry){
  if(!entry.isIntersecting)return;
  entry.target.classList.add("is-visible");
  observer.unobserve(entry.target);
 });
},{threshold:0.1,rootMargin:"0px 0px -30px 0px"});
targets.forEach(function(el,index){
 el.classList.add("home-reveal");
 el.style.setProperty("--home-delay",String((index%3)*45)+"ms");
 observer.observe(el);
});
})();