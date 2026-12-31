(function(){
"use strict";
var API="https://buddy-interest.buddygames-studio.workers.dev";
document.addEventListener("click",function(e){
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 var t=e.target;
 if(!t||!t.closest)return;
 if(t.closest("a,button,input,label,form,details,summary,video,select,textarea"))return;
 var card=t.closest("[data-details]");
 if(!card)return;
 if(window.getSelection && String(window.getSelection()).length)return;
 window.location.href=card.getAttribute("data-details");
});
var widgets=[].slice.call(document.querySelectorAll("[data-interest]"));
if(!widgets.length)return;
var memory={};
function get(k){try{return localStorage.getItem(k)||memory[k]||null;}catch(e){return memory[k]||null;}}
function set(k,v){memory[k]=v;try{localStorage.setItem(k,v);}catch(e){}}
function uuid(){
 if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();
 var a=new Uint8Array(16);crypto.getRandomValues(a);
 return Array.from(a,function(x){return x.toString(16).padStart(2,"0");}).join("");
}
function browser(){
 var id=get("bgs-interest-browser");
 if(!id){id=uuid();set("bgs-interest-browser",id);}
 return id;
}
function render(game,count){
 widgets.forEach(function(w){
  if(game&&w.dataset.interest!==game)return;
  var b=w.querySelector(".bd-vote"),c=w.querySelector(".bd-count");
  if(get("bgs-interest-vote-"+w.dataset.interest)){
   b.textContent="✓ I want this";b.disabled=true;b.setAttribute("aria-pressed","true");
  }
  if(typeof count==="number")c.textContent=count+(count===1?" vote":" votes");
 });
}
function post(path,data){
 return fetch(API+path,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
 .then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||"Something went wrong. Please try again.");return d;});});
}
render();
fetch(API+"/counts",{credentials:"omit"}).then(function(r){if(!r.ok)throw new Error();return r.json();}).then(function(d){
 Object.keys(d.counts).forEach(function(k){render(k,d.counts[k]);});
}).catch(function(){widgets.forEach(function(w){w.querySelector(".bd-count").textContent="Count unavailable";});});
widgets.forEach(function(w){
 var game=w.dataset.interest,b=w.querySelector(".bd-vote"),status=w.querySelector(".bd-status"),form=w.querySelector("form");
 b.addEventListener("click",function(){
  if(b.disabled)return;
  b.disabled=true;status.textContent="";
  post("/vote",{game:game,browser:browser()}).then(function(d){
   set("bgs-interest-vote-"+game,"1");render(game,d.count);
  }).catch(function(e){b.disabled=false;status.textContent=e.message||"Couldn't save your vote. Please try again.";});
 });
 form.addEventListener("submit",function(e){
  e.preventDefault();
  var submit=form.querySelector("button[type=submit]");
  if(submit.disabled)return;
  submit.disabled=true;status.textContent="";
  post("/subscribe",{game:game,email:form.elements.email.value,consent:true,website:form.elements.website.value}).then(function(){
   form.reset();status.textContent="Thanks. We'll email you when it launches.";
  }).catch(function(e){status.textContent=e.message||"Couldn't save your email. Please try again.";}).finally(function(){submit.disabled=false;});
 });
});
window.addEventListener("storage",function(){render();});
})();