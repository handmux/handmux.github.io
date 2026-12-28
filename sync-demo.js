// One scripted tmux pane, painted on both devices from the same frame.
(() => {
  const pane = `
    <div class="pane">
      <div class="shell"><b>meetup</b> <em>(main)</em> $ codex</div>
      <div class="session"><strong>›_ OpenAI Codex</strong><br>dir: <b>~/meetup</b></div>
      <div class="prompt"></div>
      <div class="change">• Edited <strong>map.ts</strong> <em>(+18 -0)</em>
        <div class="diff">+ const map = L.map(id)<br>+ map.fitBounds(route)</div>
      </div>
      <div class="reply"></div>
      <div class="prompt"></div>
      <div class="tests">• Ran <strong>npm test</strong><div class="log">└ <em>PASS</em> map.test.ts</div></div>
      <div class="reply"></div>
    </div>`;

  const steps = [
    ['computer', 'Add a map', '✓ Added map.ts'],
    ['phone', 'Run tests', '✓ 12 passed'],
  ];
  const frames = [];
  for (const [source, command, result] of steps) {
    for (let n = 0; n <= command.length; n++) {
      frames.push({ source, input: command.slice(0, n), delay: n === 0 || n === command.length ? 600 : 140 });
    }
    frames.push({ source, input: command, output: 'Working…', delay: 550 });
    frames.push({ source, input: command, output: '', running: true, delay: 400 });
    frames.push({ source, input: command, output: result, delay: source === 'phone' ? 2600 : 900 });
  }

  customElements.define('sync-demo', class extends HTMLElement {
    static observedAttributes = ['active', 'lang'];

    constructor() {
      super();
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.index = 0;
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>
          :host { display:block; position:relative; pointer-events:none; container-type:inline-size;
            color:#f1f7ff; text-align:left; font:500 13px/1.4 system-ui,sans-serif; }
          * { box-sizing:border-box; }
          .device { position:absolute; background:#1b1c1e; border:4px solid #0a0a0b;
            box-shadow:0 0 0 1px #aab3bc,0 20px 45px #0008; white-space:nowrap; }
          .computer { left:4%; top:5%; width:82%; height:81%; border-radius:13px; }
          .computer::after { content:""; position:absolute; top:100%; left:-5%; width:110%; height:4%;
            border-radius:2px 2px 4% 4% / 3px 3px 100% 100%;
            background:linear-gradient(#e2e6ea,#a4aab0 52%,#4f5961); }
          header { display:flex; align-items:center; padding:0 1em; background:#303034; color:#dedee1;
            border-radius:9px 9px 0 0; height:10%; font-size:clamp(10px,2cqw,14px); }
          i { width:.77em; height:.77em; border-radius:50%; background:#ff605c; margin-right:4em;
            box-shadow:1.35em 0 #ffbd44,2.7em 0 #00ca4e; }
          .bar { position:absolute; bottom:0; width:100%; padding:0 .6em; font:12px/1.55 monospace;
            background:#80cc83; color:#102319; border-radius:0 0 7px 7px; }
          .phone { width:clamp(138px,40%,211px); aspect-ratio:390/892; max-height:94%; right:2%; bottom:2%;
            border-radius:13% / 6%; overflow:hidden; }
          .phone::before { content:""; position:absolute; inset:0 0 auto; height:5.4%;
            background:#252527 url(phone-status.svg) center / 100% 100% no-repeat; }
          .phone img { position:absolute; bottom:0; width:100%; height:94.6%; }
          .pane { position:absolute; top:13%; left:3%; color:#e6e6e7;
            font:400 clamp(10px,2.2cqw,16px)/1.34 'IBM Plex Mono',monospace; }
          .phone .pane { top:19.6%; left:4%; font-size:clamp(8px,1.94cqw,12px); }
          .shell, .log { color:#adaeb3; }
          b { color:#86cfe1; }
          em, .reply { color:#99da92; font-style:normal; }
          .session { width:21ch; margin:.6em 0; padding:.4em .85em; border:1px solid #64666c;
            border-radius:.45em; color:#b8b8bc; }
          strong { color:#f5f5f7; font-weight:500; }
          .prompt { margin:.5em 0 .28em; background:#2c2d30; width:24ch; }
          .prompt:not(:empty)::before, .typing::before { content:"› "; font-weight:bold; }
          .typing::after { content:""; display:inline-block; width:.58em; height:1em; vertical-align:-.14em; background:currentColor; }
          .diff { color:#a5dca9; background:#21372a; padding-left:1ch; }
          .log { padding-left:1ch; }
          .working { color:#a8abb0; }
          .status { position:absolute; color:#9de9cc; font-size:clamp(9px,1.9cqw,13px); }
          .computer .status { position:static; margin-left:1em; }
          .phone .status { left:4%; top:14.8%; font-size:clamp(8px,1.7cqw,11px); }
          .input { box-shadow:0 0 0 2px #79ebd3,0 0 23px #58fed333,0 18px 42px #0009; }
          .status::before { content:"● "; }
          @container (min-width:501px) {
            .computer .pane { width:65%; }
            .computer .session, .computer .prompt { width:100%; }
          }
          @container (max-width:500px) {
            .computer { top:3%; height:76%; width:94%; left:3%; }
            .computer .pane { left:2%; font-size:clamp(8.5px,2.85cqw,11.5px); }
            .bar { font-size:10px; }
          }
          @container (min-width:501px) and (max-width:650px) {
            .phone { width:33%; }
          }
        </style>
        <div class="device computer" aria-hidden="true">
          <header><i></i>meetup — tmux<div class="status"></div></header>
          ${pane}
          <div class="bar">[meetup] 0:codex* 1:zsh-</div>
        </div>
        <div class="device phone" aria-hidden="true">
          <img src="shots/terminal.png" alt="">
          <div class="status"></div>
          ${pane}
        </div>`;
    }

    connectedCallback() {
      this.setAttribute('role', 'img');
      this.motion.addEventListener('change', this.update);
      document.addEventListener('visibilitychange', this.update);
      this.update();
    }

    disconnectedCallback() {
      clearTimeout(this.timer);
      this.motion.removeEventListener('change', this.update);
      document.removeEventListener('visibilitychange', this.update);
    }

    attributeChangedCallback() {
      if (this.isConnected) this.update();
    }

    update = () => {
      clearTimeout(this.timer);
      const zh = (this.lang || document.documentElement.lang).startsWith('zh');
      const frame = this.motion.matches ? frames.at(-1) : frames[this.index];
      const second = frame.source === 'phone';
      this.setAttribute('aria-label', zh ? '电脑让 Codex 添加地图，手机接着运行测试，两端显示同一个 tmux 会话。'
        : 'Ask Codex to add a map on your computer, then run tests from your phone in the same tmux session.');
      this.shadowRoot.querySelectorAll('.device').forEach(device => {
        const typing = !frame.output && !frame.running && device.classList.contains(frame.source);
        device.classList.toggle('input', typing);
        device.querySelector('.status').textContent = typing ? (zh ? '输入中' : 'Typing') : '';
        device.querySelector('.status').hidden = !typing;
        const finished = frame.running || (frame.output && frame.output !== 'Working…');
        device.querySelector('.change').hidden = !(second || finished);
        device.querySelector('.tests').hidden = !(second && finished);
        const prompts = device.querySelectorAll('.prompt');
        const replies = device.querySelectorAll('.reply');
        prompts[0].textContent = second ? steps[0][1] : frame.input;
        replies[0].textContent = second ? steps[0][2] : frame.output || '';
        prompts[1].textContent = second ? frame.input : '';
        replies[1].textContent = second ? frame.output || '' : '';
        replies.forEach(reply => reply.classList.toggle('working', reply.textContent === 'Working…'));
        prompts.forEach((prompt, i) => prompt.classList.toggle('typing', !frame.output && !frame.running && i === Number(second)));
      });
      if (this.hasAttribute('active') && !document.hidden && !this.motion.matches) {
        this.timer = setTimeout(() => {
          this.index = (this.index + 1) % frames.length;
          this.update();
        }, frame.delay);
      }
    };
  });
})();
