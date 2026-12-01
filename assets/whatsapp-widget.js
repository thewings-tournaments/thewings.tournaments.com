(function(){
"use strict";
if(window.__TW_WHATSAPP_WIDGET_LOADED)return;
window.__TW_WHATSAPP_WIDGET_LOADED=true;
function mount(){
 if(!document.body||document.getElementById("tw-whatsapp-float"))return;
 var style=document.createElement("style");
 style.id="tw-whatsapp-widget-style";
 style.textContent=`
 #tw-whatsapp-float{position:fixed;right:22px;bottom:22px;z-index:10000;width:56px;height:56px;display:grid;place-items:center;border-radius:50%;background:#25D366;color:#fff;border:2px solid #ffffffd9;box-shadow:0 10px 26px #128c4b38;text-decoration:none;animation:twWaPulse 3s ease-in-out infinite;transition:transform .22s,background .22s;isolation:isolate}
 #tw-whatsapp-float:hover{background:#20bd5a;transform:translateY(-3px) scale(1.035)}
 #tw-whatsapp-float:active{transform:scale(.96)}
 #tw-whatsapp-float:focus-visible{outline:3px solid #171719;outline-offset:4px}
 #tw-whatsapp-float svg{width:29px;height:29px;display:block;fill:currentColor}
 #tw-whatsapp-float .wa-tooltip{position:absolute;right:calc(100% + 12px);left:auto;top:50%;transform:translate(7px,-50%);padding:8px 12px;border-radius:10px;background:#171719;color:#fff;font:800 12px/1.2 Inter,Arial,sans-serif;white-space:nowrap;box-shadow:0 8px 22px #0002;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s,transform .2s,visibility .2s}
 #tw-whatsapp-float:hover .wa-tooltip,#tw-whatsapp-float:focus-visible .wa-tooltip{opacity:1;visibility:visible;transform:translate(0,-50%)}
 @keyframes twWaPulse{0%,100%{box-shadow:0 10px 26px #128c4b38,0 0 0 0 #25d3664d}50%{box-shadow:0 12px 30px #128c4b42,0 0 0 8px #25d36600}}
 @media(max-width:620px){#tw-whatsapp-float{right:15px;bottom:16px;width:52px;height:52px}#tw-whatsapp-float svg{width:27px;height:27px}#tw-whatsapp-float .wa-tooltip{display:none}}
 @media(prefers-reduced-motion:reduce){#tw-whatsapp-float{animation:none;transition:none}#tw-whatsapp-float .wa-tooltip{transition:none}}
 `;
 document.head.appendChild(style);
 var link=document.createElement("a");
 link.id="tw-whatsapp-float";
 link.href="https://wa.me/923137450054?text=Hey%20The%20Wings%20Tournaments%20Team%2C%20I%E2%80%99d%20like%20to%20know%20more%20about%20your%20tournaments%20and%20registration.%0A%0ACould%20you%20please%20assist%20me%20with%20my%20enquiry%3F";
 link.target="_blank";
 link.rel="noopener noreferrer";
 link.setAttribute("aria-label","Chat with The Wings Tournaments on WhatsApp");
 link.title="Chat with us";
 link.innerHTML='<span class="wa-tooltip" aria-hidden="true">Chat with us</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.52 3.48A11.82 11.82 0 0 0 1.9 17.58L.3 23.4l5.96-1.56A11.82 11.82 0 0 0 20.52 3.48ZM12 21.28a9.24 9.24 0 0 1-4.71-1.29l-.34-.2-3.53.93.94-3.44-.22-.35A9.26 9.26 0 1 1 12 21.28Zm5.08-6.93c-.28-.14-1.67-.82-1.93-.91-.26-.1-.45-.14-.64.14-.19.28-.73.91-.9 1.1-.17.19-.33.21-.61.07-.28-.14-1.18-.44-2.24-1.39-.83-.74-1.39-1.66-1.55-1.94-.16-.28-.02-.43.12-.57.12-.12.28-.33.42-.49.14-.17.19-.29.28-.48.1-.19.05-.36-.02-.5-.07-.14-.64-1.53-.88-2.09-.23-.55-.47-.48-.64-.49l-.55-.01c-.19 0-.5.07-.76.36-.26.28-.99.97-.99 2.36s1.01 2.74 1.15 2.93c.14.19 1.99 3.04 4.82 4.26.67.29 1.2.46 1.61.59.68.22 1.3.19 1.79.11.55-.08 1.67-.68 1.91-1.34.24-.66.24-1.23.17-1.34-.07-.12-.26-.19-.55-.33Z"/></svg>';
 document.body.appendChild(link);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});
else mount();
})();