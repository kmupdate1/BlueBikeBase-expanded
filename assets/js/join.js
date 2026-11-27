
(() => {
 const form=document.querySelector('#contactForm'), status=document.querySelector('#formStatus'), send=document.querySelector('#send');
 let widget=null, token='', ready=false, sending=false;

 function say(message,error=false){
  status.textContent=message;
  status.dataset.error=String(error);
 }

 function sync(){
  send.disabled=!ready||!token||sending;
 }

 async function setup(){
  try{
   const r=await fetch('/api/config',{
    cache:'no-store',
    signal:AbortSignal.timeout(15000)
   });

   if(!r.ok)throw Error();
   const c=await r.json();
   if(!c.siteKey)throw Error();

   const s=document.createElement('script');
   let finished=false;

   const timer=setTimeout(()=>{
    fail('認証サービスの読み込みがタイムアウトしました。再読み込みしてください。');
   },20000);

   function fail(message){
    finished=true;
    clearTimeout(timer);
    ready=false;
    token='';
    sync();
    say(message,true);
   }

   window.bbbTurnstileLoaded=()=>{
    if(finished)return;
    finished=true;
    clearTimeout(timer);

    try{
     widget=window.turnstile.render('#turnstile',{
      sitekey:c.siteKey,
      action:'contact',
      size:'flexible',
      callback:t=>{
       token=t;
       sync();
       say('入力後、送信してください。');
      },
      'expired-callback':()=>{
       token='';
       sync();
      },
      'error-callback':()=>{
       token='';
       sync();
       say('認証に失敗しました。再読み込みしてください。',true);
      }
     });

     ready=true;
     sync();

     if(!token&&status.dataset.error!=='true'){
      say('認証を確認しています。');
     }
    }catch(e){
     console.error(e);
     fail('認証の初期化に失敗しました。再読み込みしてください。');
    }
   };

   s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=bbbTurnstileLoaded';

   s.onerror=()=>fail('認証サービスを読み込めません。再読み込みしてください。');

   document.head.append(s);

  }catch{
   say('現在、オンライン受付は準備中です。送信はできません。',true);
  }
 }

 form.addEventListener('submit',async e=>{
  e.preventDefault();

  if(!form.reportValidity()||!ready||!token||sending)return;

  sending=true;
  sync();
  say('送信中…');

  const data=Object.fromEntries(new FormData(form));
  data.token=token;
  data.consent=form.elements.consent.checked;

  try{
   const r=await fetch('/api/contact',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data)
   });

   const result=await r.json();

   if(!r.ok)throw Error(result.error||'送信できませんでした。');

   form.reset();
   say('送信を受け付けました。受付ID：'+result.id);

  }catch(e){
   say(e.message||'通信に失敗しました。入力内容は保持しています。',true);
  }finally{
   sending=false;
   token='';

   if(widget!==null)window.turnstile.reset(widget);

   sync();
  }
 });

 setup();
})();

/* BlueBikeBase — Hero Slideshow */

(() => {
    'use strict';

    const slides = [
        ...document.querySelectorAll('.join-hero > .hero-slide')
    ];

    if (slides.length < 2) return;

    if (window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches) return;

    const DISPLAY_TIME = 8000;
    const FADE_TIME = 2000;

    let current = 0;

    async function nextSlide() {
        const next = (current + 1) % slides.length;

        const outgoing = slides[current];
        const incoming = slides[next];

        try {
            await incoming.decode();
        } catch {
            setTimeout(nextSlide, DISPLAY_TIME);
            return;
        }

        incoming.classList.add('is-incoming');

        requestAnimationFrame(() => {
            incoming.classList.add('is-active');

            setTimeout(() => {

                // 古い画像をアニメーションなしで非表示
                outgoing.classList.add('no-transition');
                outgoing.classList.remove('is-active');

                // スタイルを確定させる
                void outgoing.offsetWidth;

                // 新しい画像の重なり順を戻す
                incoming.classList.remove('is-incoming');

                // 次回に備えてアニメーションを復元
                outgoing.classList.remove('no-transition');

                current = next;

                setTimeout(nextSlide, DISPLAY_TIME);

            }, FADE_TIME + 50);
        });
    }

    setTimeout(nextSlide, DISPLAY_TIME);
})();