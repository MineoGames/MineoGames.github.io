(() => {
  if (!window.CanvasRenderingContext2D || !CanvasRenderingContext2D.prototype.roundRect) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => (1 - Math.cos(Math.PI * clamp(n))) / 2;
  const round = (c,x,y,w,h,r) => { c.beginPath(); c.roundRect(x,y,w,h,r); };
  function pointer(c,x,y,press) {
    c.save(); c.translate(x,y);
    if(press) {
      c.fillStyle='rgba(47,110,229,.18)'; c.beginPath();c.arc(0,0,33,0,Math.PI*2);c.fill();
    }
    c.scale(press?1.26:1.45,press?1.26:1.45);
    c.fillStyle='#13171f';c.strokeStyle='white';c.lineJoin='round';c.lineWidth=2.4;
    c.shadowColor='#080a0c55'; c.shadowBlur=6;
    let path=new Path2D('M0 0 L3 36 L11 28 L18 43 L25 40 L18 25 L31 25 Z');
    c.stroke(path);c.fill(path);c.restore();
  }
  function ticket(c,x,y,w,h,r,fill,line,lift) {
    c.save();
    c.shadowColor=lift?'#101e3e3b':'#00000012';c.shadowBlur=lift?20:5;c.shadowOffsetY=lift?9:2;
    round(c,x,y,w,h,r); c.fillStyle=fill; c.fill();c.restore();
    c.strokeStyle=line; c.lineWidth=lift?4:2;c.stroke();
  }
  // Reorder tasks under the priority headings, leaving completion untouched.
  function scope(c, img, t) {
    const first = ease((t-800)/760), second = ease((t-2470)/760);
    const count = Number(first >= .65) + Number(second >= .65);
    c.fillStyle = '#fff';
    c.fillRect(0,0,1080,548);
    c.textBaseline = 'middle';
    function group(y,high) {
      c.fillStyle = '#5c5b59';
      c.beginPath(); c.moveTo(42,y-7); c.lineTo(66,y-7); c.lineTo(54,y+7); c.fill();
      const w = high ? 94 : 132;
      round(c,86,y-23,w,46,9);
      c.fillStyle = high ? '#f4e4b7' : '#cce4fa'; c.fill();
      c.font = '500 31px "Segoe UI", sans-serif';
      c.fillStyle = high ? '#705924' : '#28537b';
      c.fillText(high ? 'high' : 'normal',103,y-1);
      c.fillStyle = '#80807c'; c.fillText(high ? count : 4-count,104+w,y-1);
    }
    function row(name,y,lift=0) {
      c.save();
      if (lift) {
        c.translate(18*lift,0);
        ticket(c,64,y-36,940,72,11,'#ffffff','#5ba5ff',true);
      } else {
        c.fillStyle='#eeeeed'; c.fillRect(86,y+38,920,2);
      }
      c.translate(90,y-18);
      c.fillStyle='#f53554';
      c.fill(new Path2D('M0 0 H19 L30 11 V36 H0 Z'));
      c.strokeStyle='white'; c.lineWidth=2.5;
      c.stroke(new Path2D('M19 1 V11 H29 M7 21 L13 27 L24 16'));
      c.fillStyle='#30302e'; c.font='600 34px "Segoe UI", sans-serif';
      c.fillText(name,52,17);
      c.restore();
    }
    group(54,true);
    // Fade the lower heading as the dragged row passes over it.
    c.globalAlpha = 1 - Math.sin(Math.PI * (first + second)) ** 2;
    group(144+80*(first+second),false);
    c.globalAlpha = 1;
    row('Create the apartment lighting pass',384);
    row('Design the second level',464);
    row('Build the apartment mission',224-90*first,first < 1 ? Math.sin(Math.PI*first) : 0);
    row('Implement vermin detection feedback',304-90*second,second < 1 ? Math.sin(Math.PI*second) : 0);
    if (t>190 && t<3760) {
      const next = ease((t-1560)/800);
      c.globalAlpha=ease((t-190)/260)*(1-ease((t-3350)/410));
      pointer(c,652+100*(1-ease((t-190)/600))+125*next,241-90*first+170*next-90*second,
        (t>=720 && t<1620) || (t>=2400 && t<3300));
      c.globalAlpha=1;
    }
  }
  // Two excerpts from the studio review, followed by the native chart tooltip.
  function sprintReview(c, img, t, [estimate, day]) {
    const scroll = ease((t-2500)/940);
    const {width, height} = c.canvas;
    const cardHeight = estimate.naturalHeight;
    const scale = height / (2 * cardHeight);
    const offset = Math.round(scroll * height);
    c.fillStyle = '#fff';
    c.fillRect(0, 0, width, height);

    // Keep the two original cards legible together, then pan to the full chart.
    const inset = (width - width*scale)/2;
    c.drawImage(estimate, inset, -offset, width*scale, height/2);
    c.drawImage(img, 0, 0, width, cardHeight, inset, height/2-offset, width*scale, height/2);
    const chartHeight = img.naturalHeight - cardHeight;
    c.drawImage(t >= 4480 ? day : img, 0, cardHeight, width, chartHeight,
      0, height-offset+(height-chartHeight)/2, width, chartHeight);

    if (t > 3370) {
      const travel = ease((t-3370)/1110);
      c.save();
      c.globalAlpha = ease((t-3370)/260);
      c.translate(1140-186*travel, 452-260*travel);
      c.scale(.75,.75);
      c.rotate(-.64);
      pointer(c, 0, 0, false);
      c.restore();
    }
  }
  function timeline(c,img,t) {
    // The screenshot uses 80 px per day. Extend the visible range for the label.
    c.fillStyle='white'; c.fillRect(0,0,1616,546);
    c.drawImage(img,0,0);
    c.drawImage(img,1448,0,8,546,1456,0,160,546);
    c.fillStyle='#a1a1a0'; c.font='24px Manrope, sans-serif';c.textAlign='center';
    c.fillText('24',1500,104);c.fillText('25',1580,104);
    c.drawImage(img,413,509,751,12,413,346,751,72);
    c.drawImage(img,414,509,240,12,414,417,240,11);
    c.drawImage(img,906,509,90,12,906,417,90,11);
    const overlap=ease((t-180)/300)*(1-ease((t-1630)/400));
    if(overlap>0) {
      c.save();c.globalAlpha=overlap;
      c.fillStyle='#ff394915';c.fillRect(420,65,400,355);
      c.fillStyle='#ff384b';c.fillRect(420,123,400,5);
      c.strokeStyle='#ed384a';c.lineWidth=3;
      round(c,263,203,556,70,13);c.stroke();c.restore();
    }
    const drag=ease((t-1370)/1140), x=Math.round(423+400*drag);
    const lift=t>=1210&&t<2610;
    const settled=ease((t-2530)/180)*(1-ease((t-3320)/380));
    if(settled>0){c.save();c.globalAlpha=settled;c.fillStyle='#216ce7';c.fillRect(820,123,560,5);c.restore()}
    ticket(c,x,347,556,70,13,'white',lift?'#2f6ee5':settled>.2?'#3076dc':'#e6e5e3',lift);
    c.drawImage(img,435,353,540,58,x+12,353,540,58);
    // Keep the label legible over the weekend columns.
    c.save();c.globalCompositeOperation='multiply';c.drawImage(img,975,360,182,43,x+552,360,182,43);c.restore();
    if(t>600&&t<3080) {
      c.save();c.globalAlpha=ease((t-600)/160)*(1-ease((t-2740)/340));
      let enter=1-ease((t-600)/580),exit=ease((t-2610)/460);
      pointer(c,x+171+182*enter+36*exit,385+98*enter+66*exit,lift);c.restore()
    }
  }
  function board(c,img,t) {
    c.drawImage(img,0,0);
    if(t>=3100)return;
    const drag=ease((t-1090)/1050), lift=t>=940&&t<2220;
    const shift=Math.round(430*(1-ease((t-1240)/610)));
    c.fillStyle='#fcf5f5';c.fillRect(48,88,548,428);
    c.fillStyle='#f9f6fb';c.fillRect(624,88,548,428);
    if(shift<422)c.drawImage(img,51,94,541,422,51,94+shift,541,422);
    const x=61+Math.round(576*drag), y=101-Math.round(19*Math.sin(Math.PI*drag));
    if(lift){
      c.save(); c.globalAlpha=ease((t-940)/340);
      round(c,637,101,522,442,22);c.fillStyle='#b48cd62d';c.fill();
      c.setLineDash([12,9]);c.lineWidth=3;c.strokeStyle='#aa7ccc';c.stroke();c.restore();
    }
    if(t<2220){
      c.save();c.translate(x+261,y+212);c.rotate(-.021*Math.sin(Math.PI*drag));
      ticket(c,-261,-212,522,448,21,'#fff',lift?'#4580f6':'#fadbd8',lift);
      c.drawImage(img,646,112,504,404,-252,-201,504,404);
      c.restore();
    }else c.drawImage(img,629,92,538,424,629,92,538,424);
    if(t>280&&t<2860){
      let enter=1-ease((t-280)/590),exit=ease((t-2240)/620);
      c.save();c.globalAlpha=ease((t-280)/170)*(1-ease((t-2450)/410));
      pointer(c,x+370+130*enter+76*exit,y+128+142*enter+84*exit,lift);c.restore();
    }
  }
  if (!window.IntersectionObserver) return;
  const viewer = document.querySelector('.ugo-viewer');
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'ugo-playback';
  let paused = false;
  function label() {
    const fr = document.documentElement.lang === 'fr';
    pause.setAttribute('aria-label', paused
      ? (fr ? 'Relancer les animations' : 'Replay animations')
      : (fr ? 'Suspendre les animations' : 'Pause animations'));
    pause.title = pause.getAttribute('aria-label');
    pause.classList.toggle('is-paused', paused);
  }
  label();
  pause.addEventListener('click', () => { paused = !paused; label(); });
  document.querySelector('.ugo-tour .ugo-label').append(pause);

  for (const [kind, paint] of [['priority', scope], ['gantt1', timeline], ['board', board], ['review', sprintReview]]) {
    const img = document.querySelector('.ugo-step img[src$="' + kind + '-proof.png"]');
    if (!img) continue;
    const step = img.closest('details');
    const canvas = document.createElement('canvas');
    canvas.width = kind === 'gantt1' ? 1616 : +img.getAttribute('width');
    canvas.height = +img.getAttribute('height');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) continue;
    img.after(canvas);
    const review = kind === 'review';
    const duration = review ? 4800 : 3900;
    if (review) canvas.height = 800;
    const extras = review ? [new Image(), new Image()] : [];
    let id, replay, revision = 0, visible = false;
    function stop() {
      revision++;
      cancelAnimationFrame(id);
      clearTimeout(replay);
    }
    function finish() {
      stop();
      if (review) canvas.hidden = true;
      else if (!canvas.hidden) paint(ctx, img, 4000);
    }
    function cycle() {
      const start = performance.now();
      function tick(now) {
        const elapsed = Math.max(0, now - start);
        paint(ctx, img, elapsed, extras);
        canvas.hidden = false;
        if (elapsed < duration) id = requestAnimationFrame(tick);
        else replay = setTimeout(cycle, 1600);
      }
      id = requestAnimationFrame(tick);
    }
    async function play() {
      stop();
      if (!step.open || reduced.matches) canvas.hidden = true;
      if (!visible || !step.open || reduced.matches || paused || document.hidden || viewer?.open) return;
      const current = revision;
      try {
        extras.forEach((frame, i) => {
          if (!frame.src) frame.src = new URL(i ? 'review-day.png' : 'review-estimate.png', img.src).href;
        });
        await Promise.all([img, ...extras].map(frame => frame.decode()));
      } catch { return; }
      if (current !== revision || img.naturalWidth !== +img.getAttribute('width')) return;
      cycle();
    }
    const screen = img.closest('a');
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      play();
    }, {threshold: .35}).observe(screen);
    step.addEventListener('toggle', play);
    step.querySelector('summary').addEventListener('click', () => {
      if (step.open && matchMedia('(min-width: 60rem)').matches) play();
    });
    screen.addEventListener('click', event => {
      if (screen.hasAttribute('href') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) finish();
    }, true);
    viewer?.addEventListener('close', play);
    pause.addEventListener('click', play);
    document.addEventListener('visibilitychange', play);
    reduced.addEventListener('change', play);
  }
})();
