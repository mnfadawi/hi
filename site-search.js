/* Phone ElectriK: search the website. No prices on purpose. */
(function(){
  var S=[
    ['iPhone Repair','Every iPhone, old and new','iphone-repair.html','apple ios 10 iphone 18 pro max 17 air 16e 17e 16 plus 15 14 13 mini 12 11 xs x xr 8 se2 7 6s 6 5s se 5c 5 4g 4s'],
    ['Samsung Repair','Galaxy S, A, Note, Z Fold and Z Flip','samsung-repair.html','galaxy android samsung note 20 ultra 10 plus lite 9 8 5 4 3 2 s25 edge s24 5g fe s23 s22 s21 s20 s10 s10e s9 s8 active s7 s6 s5 s4 s3 xcover pro z flip f707u1 6 7 fold a01 a02 a02s a03s a10e a11 a12 a13 4g sansung a14 a146u a15 a156u a16 a166 a17 a20 a20s a21 a21s a22 a225 a226 a23 a30 a30s a32 a33 a35 a36 a42 a50 a50s a51 a52 a53 a54 a546 a70 a71 m23 j337 j327 j2 core j737 j727 j700'],
    ['Google Pixel Repair','Every Pixel, old and new','pixel-repair.html','android google pixel 10 pro xl 9 8 8a 7 7a 6 6a 5a 5g 5 4 4a 3a 3'],
    ['iPad & Tablet Repair','iPad, iPad Air, iPad Pro, iPad mini and Samsung Galaxy Tab','ipad-repair.html','tablet apple android lcd glass ipad pro 12 9 5 6 3rd 4th 2nd 1st 11 5th m4 1 2 3 10 7 air 4 m2 a2696 a16 a3354 8 mini samsung galaxy tab a9 plus x210 x215 x218 a 10 1 t510 a7 lite 8 7 sm t227u s6 4 p610 p615 s7 fe 12 t730 t733 t735 t736 t737 t738 s8 a8 0 t280 5 t590 t595 t597'],
    ['Motorola Repair','Moto G, Moto E, Moto Edge, Stylus and more','brands.html','motorola android moto e4 plus xt1770 x4 xt1900 g6 play xt1922 e5 xt1924 xt1925 xt1926 p30 xt1941 g7 xt1952 power supra xt1955 g t mobile revvlry e6 xt2005 g8 xt2019 xt2041 4 6 7 dl stylus xt2043 e xt2052 5g one xt2075 xt2093 mc36e ace xt2113 1 2 3 g10 xt2117 g20 xt2128 xt2131 g50 xt2137 pure xt2163 xt2165 stylos 4g xt2211 xt2215 xt2213 g32 xt2235 xt2311 xt2313 xt2315 xt2413 xt2415 xt2417 xt2419 g04 xt2421 24 xt2423 xt2513 xt2615 xt2613 xt2617 xt2517 xt2271 edge s30 g200 g34 xt2363 60 pro xt2507 fusion xt2503 xt2519 xt2025 xt2141 fast xt2045 xt1764 xt2115 xt e7 xt2095 z2 xt1710 z gl40 x xt1056'],
    ['LG Repair','Stylo, K series, Velvet, ThinQ and more','brands.html','android lg k40 k31 aristo 5 phoenix stylo 6 3 plus k8 4 k51 k10 k30 k92 5g k20 k22 pluss k50 q70 v60 thinq g8x g7 one velvet'],
    ['OnePlus Repair','OnePlus and OnePlus Nord','brands.html','android oneplus nord n30 oppo a54 5g cph2513 n100 n10 n200 de2118 n300 cph2389 7 9 plus pro 13'],
    ['T-Mobile REVVL, TCL & Alcatel Repair','Phones and tablets','brands.html','tmobile android t mobile revvl 8 7 pro 6 x 5g v 4 alcatel 3x 3v tcl 20xe 30xe joy tab 2'],
    ['ZTE, Nokia, HTC & Coolpad Repair','We fix these phones too','brands.html','android htc u12 plus zte z max z982 xl n9650 pro 2 z981 coolpad legacy 3705a nokia x100 g300 n1374dl'],
    ['iPod Touch Repair','Screen, battery and charging port. Ask us about yours','quote.html','apple ipod touch 5 6 7 8 4'],
    ['MacBook & Laptop Repair','MacBook, Windows laptops and desktop PCs','laptop-repair.html','macbook mac laptop computer pc desktop windows notebook keyboard trackpad chromebook'],
    ['PlayStation Repair','PS4, PS5. We also repair Xbox','playstation-repair.html','playstation ps4 ps5 sony console xbox game'],
    ['Nintendo Switch Repair','All Switch models','nintendo-switch-repair.html','nintendo switch console game lite oled'],
    ['Apple Watch Repair','Screen and battery replacement','services.html#watch','smartwatch iwatch apple watch ultra 49 1st 2nd 8 45 41 7 se2 40mm 48mm 5 se1 6 41mm 44mm 4 2 3 38mm 42mm 1 38'],
    ['All Brands We Fix','Apple, Samsung, Google, Motorola, LG and more','brands.html','brands brand devices models make which phones what do you fix'],
    ['Screen Replacement','Cracked screen, lines, black screen, touch not working','screen-repair.html','screen cracked broken shattered glass display lcd oled lines black green white ghost touch not working digitizer'],
    ['Battery Replacement','Drains fast, shuts off, swollen battery','battery-replacement.html','battery drains dies dying swollen shuts off charge hold health'],
    ['Charging Port Repair & Replacement','Won’t charge or loose cable. We try to fix it first','charging-port-repair.html','charging charge port charger plug cable loose usb lightning type-c maintenance clean cleaning'],
    ['Back Glass Replacement','Cracked back of the phone','back-glass-repair.html','back glass rear cracked broken'],
    ['Camera Replacement','Front and back cameras. Cracked lens glass too','services.html#camera','camera blurry photos pictures front back rear selfie lens glass cracked'],
    ['Speaker Replacement','Can’t hear calls or sound is low. Call or text us to ask','quote.html','speaker earpiece ear sound audio hear volume loud quiet low muffled bottom top ringer'],
    ['Home Button Replacement','Older iPhones and iPods. Call or text us to ask','quote.html','home button press click'],
    ['Housing (Phone Frame) Replacement','Bent or broken phone body. Call or text us to ask','quote.html','housing frame body bent chassis'],
    ['Phone Got Wet? (Liquid Damage)','Water, drinks or any liquid','services.html#liquid','water wet liquid spill dropped pool toilet rain drink'],
    ['Not Sure What’s Wrong?','Won’t turn on, black screen, frozen, stuck on the Apple logo. We find the problem','diagnostic.html','diagnostic diagnosis dead won’t turn on wont no power black screen frozen stuck apple logo looping loop boot restarting freezing not sure problem check'],
    ['Data Recovery & Transfer','Photos, contacts and files. Phone to phone or computer','data-recovery.html','data photos pictures contacts files transfer move recover recovery backup new phone'],
    ['Forgot Your Passcode? We Can Remove It','Screen passcode or PIN. This erases the phone','services.html#unlock','passcode password pin forgot locked unlock lock screen','unlock unlocking device'],
    ['Locked by a Google Account? (Android)','We can try to remove it. Not every phone','services.html#google-lock','google account frp android lock locked unlock'],
    ['SIM Unlock: Use Any Carrier','We can try. Not every phone','services.html#sim-unlock','sim unlock carrier network locked att verizon t-mobile tmobile metro cricket'],
    ['Erase Your Phone (Factory Reset)','Phones, laptops and computers. Selling or starting fresh','services.html#reset','reset factory wipe erase clean sell selling laptop desktop computer'],
    ['Slow Phone or Computer? Virus Removal','Pop-ups, slow, acting strange','services.html#virus','virus malware slow pop-ups popups ads hacked lag freezing'],
    ['Parts We Order for You','For less common devices','services.html#special','order part parts special rare uncommon'],
    ['HDMI Port (PlayStation)','No picture on your TV','playstation-repair.html','hdmi tv no picture signal port ps5 ps4'],
    ['Disc Drive (PlayStation)','Won’t read or take discs','playstation-repair.html','disc disk drive cd dvd blu-ray game'],
    ['Controllers & Joy-Con','Call or text us to ask','playstation-repair.html','controller joystick drift joy-con joycon gamepad'],
    ['All Repair Services','Everything we fix, in one place','services.html','services repairs repair menu list everything'],
    ['Accessories','Cases, screen protectors, chargers, cables, power banks, car mounts and more','accessories.html','accessories case cases screen protector tempered charger cable cables power bank brick car mount magnet magsafe pouch holster belt aux headphones earbuds airpods'],
    ['Phones & Devices for Sale','Refurbished phones, tablets, laptops and Apple Watches','accessories.html','buy refurbished used phone phones for sale shop store sell trade'],
    ['Prepaid Phone Lines','Get a prepaid line here','prepaid.html','prepaid plan line sim card lyca simple mobile refill'],
    ['Get a Free Quote','Ask us online, by text, by phone or in the store','quote.html','quote estimate how much cost price prices pricing'],
    ['Warranty & Policies','Our warranty on the part we replace','policies.html','warranty guarantee policy policies return'],
    ['Hours & Location','Torrance, CA. Directions and map','contact.html','hours open close closed today location address directions where map contact call text phone number email'],
    ['Areas We Serve','Torrance and nearby cities','contact.html#areas','areas near me nearby cities redondo gardena lomita carson harbor'],
    ['About Us','Who we are','about.html','about us who owner shop story team'],
    ['Customer Reviews','Read reviews or leave us one','review.html','reviews review rating ratings stars yelp google feedback'],
    ['Questions (FAQ)','Answers to common questions','faq.html','faq questions question answers help'],
    ['Follow Us','TikTok, Instagram and YouTube','social.html','social follow tiktok instagram youtube videos'],
    ['Home','Phone ElectriK home page','index.html','home main start']
  ];
  var SOFT=' fix fixed fixing repair repairs repaired replace replaced replacement replacements new my the a an do does you your can could i im need want how to for of on in is it its please with and or we get got have has help service services phone phones device devices at me broken it’s ';
  function norm(s){return (s||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
  var IDX=S.map(function(e){return {e:e,t:' '+norm(e[0])+' ',h:' '+norm(e[0]+' '+e[1]+' '+e[3])+' '};});
  function hit(it,x){return it.h.indexOf(' '+x)>-1||(x.length>3&&it.h.indexOf(x)>-1);}
  function find(q){
    var w=norm(q).split(' ').filter(function(x){return x.length>1||/\d/.test(x);});
    if(!w.length) return null;
    /* a word nobody knows means we don't have a page for it */
    var hard=w.filter(function(x){return SOFT.indexOf(' '+x+' ')<0;});
    if(!hard.length) return {known:true,r:IDX.filter(function(it){return /^(All Repair Services|All Brands We Fix|Get a Free Quote|Hours & Location)$/.test(it.e[0]);}).map(function(it){return {e:it.e};})};
    var known=hard.every(function(x){return IDX.some(function(it){return hit(it,x);});});
    var r=[];
    IDX.forEach(function(it){var sc=0,n=0,mw=[];
      w.forEach(function(x){var m=false;if(it.t.indexOf(' '+x)>-1){sc+=3;m=true;}
        if(it.h.indexOf(' '+x)>-1){sc+=2;m=true;}else if(x.length>3&&it.h.indexOf(x)>-1){sc+=1;m=true;}
        if(m&&SOFT.indexOf(' '+x+' ')<0){n++;mw.push(x);}if(it.h.indexOf(' '+x+' ')>-1)sc+=1;if(it.e[4]&&(' '+it.e[4]+' ').indexOf(' '+x+' ')>-1)sc+=4;});
      if(n>0)r.push({e:it.e,n:n,s:sc,mw:mw});});
    r.sort(function(a,b){return b.n-a.n||b.s-a.s;});
    if(!known||!r.length) return {known:false,r:r.slice(0,3)};
    /* if some results match every word, show those (names that match first) */
    var inT=function(x,y){return (' '+norm(x.e[0])+' '+(x.e[4]||'')+' ').indexOf(' '+y)>-1;};
    var full=r.filter(function(x){return x.n===hard.length;});
    if(full.length){full.sort(function(a,b){var ta=hard.every(function(y){return inT(a,y);}),tb=hard.every(function(y){return inT(b,y);});return (tb-ta)||b.s-a.s;});return {known:true,r:full.slice(0,4)};}
    /* otherwise the best result for each word */
    var top=[];
    hard.forEach(function(y){var c=r.filter(function(x){return x.mw.indexOf(y)>-1;});
      var b=c.filter(function(x){return inT(x,y);})[0]||c[0];if(b&&top.indexOf(b)<0)top.push(b);});
    top.sort(function(a,b){return b.n-a.n||b.s-a.s;});
    return {known:true,r:top.slice(0,4)};
  }
  function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML;}
  var CTA='<div class="srch-cta"><a href="tel:3233486756">&#128222; Call (323) 348-6756</a><a href="sms:+13233486756">&#128172; Text Us</a><a href="contact.html">&#128205; Visit the Store</a></div>';
  document.querySelectorAll('.srch').forEach(function(box){
    var inp=box.querySelector('input'),out=box.querySelector('.srch-out'),t;
    function run(){var q=inp.value,f=find(q);
      if(f===null){out.innerHTML='';return;}
      var hits=function(L){return L.map(function(x){return '<a class="srch-hit" href="'+x.e[2]+'"><b>'+esc(x.e[0])+'</b><small>'+esc(x.e[1])+'</small><span>&rsaquo;</span></a>';}).join('');};
      if(!f.known){out.innerHTML='<div class="srch-none"><p><b>Sorry, we couldn’t find “'+esc(q)+'” on our website.</b></p><p>That doesn’t mean we can’t help. We can most likely do this repair or find what you’re looking for. Call or text us, or come to the store and ask us.</p>'+CTA+'</div>'+(f.r.length?'<p class="srch-more">These might also help:</p>'+hits(f.r.slice(0,3)):'');return;}
      out.innerHTML=hits(f.r)+'<p class="srch-more">Don’t see it? We can most likely still help. <a href="tel:3233486756">Call</a>, <a href="sms:+13233486756">text</a> or <a href="contact.html">visit the store</a> and ask us.</p>';
    }
    inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(run,150);});
    box.addEventListener('submit',function(ev){ev.preventDefault();run();});
  });
})();
/* open a details card when the page is opened at its #id (e.g. from search) */
(function(){
  function open(){var h=location.hash.slice(1);if(!h)return;var el=document.getElementById(h);
    if(el&&el.classList.contains('acc')&&!el.classList.contains('acc-open')){var b=el.querySelector('.acc-btn');if(b)b.click();}}
  window.addEventListener('load',open);window.addEventListener('hashchange',open);
})();
