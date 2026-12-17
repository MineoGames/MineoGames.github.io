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
  // Timed illustrations of the two edits, drawn from the original screenshots.
  for (const [kind, paint] of [['gantt1', timeline], ['board', board]]) {
    const img = document.querySelector('.ugo-step img[src$="' + kind + '-proof.png"]');
    if (!img) continue;
    const step = img.closest('details');
    const canvas = document.createElement('canvas');
    canvas.width = kind === 'board' ? 1776 : 1616;
    canvas.height = kind === 'board' ? 516 : 546;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) continue;
    img.after(canvas);
    let id, revision = 0;
    function stop() {
      revision++;
      cancelAnimationFrame(id);
    }
    function finish() {
      stop();
      if (!canvas.hidden) paint(ctx, img, 4000);
    }
    async function play() {
      stop();
      const current = revision;
      canvas.hidden = true;
      if (!step.open || reduced.matches) return;
      try { await img.decode(); } catch { return; }
      if (current !== revision || !step.open || img.naturalWidth !== +img.getAttribute('width')) return;
      const start = performance.now();
      function tick(now) {
        const elapsed = Math.max(0, now - start);
        paint(ctx, img, elapsed);
        canvas.hidden = false;
        if (elapsed < 3900) id = requestAnimationFrame(tick);
      }
      id = requestAnimationFrame(tick);
    }
    step.addEventListener('toggle', play);
    step.querySelector('summary').addEventListener('click', () => {
      if (step.open && matchMedia('(min-width: 60rem)').matches) play();
    });
    img.closest('a').addEventListener('click', finish, true);
    reduced.addEventListener('change', play);
    if (step.open) play();
  }
})();
