(() => {
  'use strict';
  const root = document.getElementById('app');
  const url = new URL(location.href);
  // Old links to conversation-only views now land on the task profiles.
  const legacySection = ['#user-responses','#interaction-traits','#response-overview'].includes(url.hash);
  if (legacySection || url.searchParams.has('profiles') || url.searchParams.has('situation')) {
    url.searchParams.delete('profiles');
    url.searchParams.delete('situation');
    if (legacySection) url.hash = 'personas';
    try { history.replaceState(history.state,'',url); } catch { /* Embedded viewers may disable history writes. */ }
  }
  const lang = url.searchParams.get('lang') === 'zh' ? 'zh' : 'en';
  const zh = lang === 'zh';
  const t = (en, cn) => zh ? cn : en;
  const num = n => n.toLocaleString('en-US');
  const film = 'assets/realcodebench-intro' + (zh ? '-zh' : '');
  const sections = [
    ['rubrics', t('Examples', '案例')],
    ['framework', t('Method', '构建与评测')],
    ['dataset', t('Dataset', '数据分布')],
    ['rigor', t('User characteristics', '用户特征')],
    ['leaderboard', t('Leaderboard', '模型榜单')],
    ['citation', t('Cite', '引用')]
  ];
  function heading(i, title, desc = '') {
    return `<header class="chapter"><div class="eyeline"><span>0${i}</span>${sections[i - 1][1]}</div>
      <h2${i===4?' id="personas"':''}>${title}</h2>${desc ? `<p>${desc}</p>` : ''}</header>`;
  }
  function header() {
    return `<a href="#main" class="skip">${t('Skip to content','跳到正文')}</a>
      <header class="mast"><div class="wrap mast-row">
        <a href="#top" class="brand" aria-label="${t('RealCodeBench home','RealCodeBench 首页')}"><img src="assets/dots-studio-logo.png" alt="dots studio" width="130" height="22"></a>
        <a class="lang" hreflang="${t('zh','en')}" lang="${t('zh','en')}" href="?lang=${t('zh','en')}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>${t('中文','English')}</a>
        <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="${t('Menu','目录')}"><i></i><i></i></button>
        <nav id="nav" aria-label="${t('On this page','页内导航')}">${sections.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav>
      </div></header>`;
  }
  function metrics(d) {
    const rows = [
      [d.tasks, t('Engineering tasks','工程任务')],
      [d.total_turns, t('Planned user turns','计划用户轮次')],
      [d.total_atoms, t('Requirement versions','元需求')]
    ];
    return rows.map(([n,label])=>`<div><dt>${label}</dt><dd>${num(n)}</dd></div>`).join('');
  }
  function hero() {
    return `<div class="cover"><div class="wrap">
      <div class="lead-grid">
        <div class="intro">
          <h1>Real<wbr><span>Code</span><wbr>Bench</h1>
          <p class="question">${t('<strong>Can coding agents deliver reliably</strong> across diverse, complex real-world settings as user needs and environments evolve?', '<span>在真实多样复杂动态的用户与环境的场景中，</span><strong>编程智能体能可靠交付吗？</strong>')}</p>
          <p class="summary">${t('Developers worked with AI to create 84 coding tasks that capture the complexity of collaboration on real projects. Simulated users can add or revise multiple requirements, give feedback, or clarify requests. The workspace and the services it depends on can also change. We check the agent’s actions and results at every turn.', '开发者和 AI 从真实项目中整理出 84 道编程任务，重现复杂的协作过程。模拟用户可以新增/修改多个需求、给出反馈或澄清，工作区与依赖的服务也可能发生改变。我们逐轮检查智能体的操作和交付结果。')}</p>
          <div class="byline">Mengjie Ren<sup>*</sup><wbr> · Guozhao Mo<sup>*</sup><wbr> · Xingyu Li<wbr> · Jie Lou<sup>†</sup></div>
          <p class="credits">* ${t('Equal contribution','同等贡献')} &nbsp; † ${t('Project lead','项目负责人')}</p>
          <div class="lead-actions"><a class="action" href="#rubrics">${t('Explore a task','看一道题')} <span aria-hidden="true">↓</span></a>
          <a class="line-link" href="#framework">${t('How it works','评测方法')} <span aria-hidden="true">↓</span></a></div>
        </div>
        <figure class="movie">
          <div class="screen">
            <video playsinline controls preload="none" poster="${film}-poster.jpg" src="${film}.mp4" aria-label="${t('Briarleaf case walkthrough, silent with on-screen text','双语标本工作台案例演示，静音字幕版')}"></video>
            <button class="play" hidden aria-label="${t('Play the introduction','播放介绍视频')}"><svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30"><path fill="currentColor" d="M8 4 Q8 2 10 3 L27 14 Q29 15 27 16 L10 27 Q8 28 8 26Z"/></svg></button>
          </div>
          <button type="button" id="back-to-turn" class="line-link" hidden></button>
          <p class="movie-error" hidden role="status"></p>
          <figcaption><span><b>${t('Illustrated example','案例短片')}</b> &nbsp; ${t('Briarleaf','双语标本工作台示意')} <span id="duration"> · 53${t(' s',' 秒')}</span></span>
          <span class="movie-links"><a href="${film}.txt" target="_blank" rel="noopener">${t('Transcript','文字稿')} ↗</a><a download href="${film}.mp4">${t('Download','下载视频')} ↓</a></span></figcaption>
        </figure>
      </div>
      <dl class="numbers" hidden></dl>
    </div></div>`;
  }
  function figure(i) {
    const drawings = [
      '<rect x="6" y="12" width="78" height="48" rx="4"/><path d="M7 23h76M14 18h2m4 0h2m4 0h2M18 33l7 6-7 6m12 1h12"/><path class="fill" d="M53 41V30h13l5 5h18v27H53z"/><path class="tint" d="M53 62l5-21h36l-5 21z"/>',
      '<path d="M9 10h57v28H28L17 48V38H9zM19 20h28m-28 8h16"/><path class="fill" d="M39 29h54v27h-9v10L73 56H39z"/><path d="M50 39h30M50 47h18"/>',
      '<path d="M12 20h76M35 20c17 0 13 31 32 31h21"/><circle cx="12" cy="20" r="6" class="fill"/><circle cx="35" cy="20" r="6" class="tint"/><circle cx="61" cy="20" r="6" stroke-dasharray="3 3"/><circle cx="86" cy="51" r="7" class="accent"/><path d="M78 13l14 14m0-14L78 27"/>',
      '<path d="M18 19h-6v45h61v-5M24 7h55v50H24z"/><path class="fill" d="M30 3h12v8H30zm31 0h12v8H61z"/><path d="M32 23l3 3 5-6m-8 14 3 3 5-6m-8 14 3 3 5-6M47 23h21m-21 11h15m-15 11h22"/>',
      '<rect x="15" y="9" width="58" height="43" rx="3"/><path d="M16 20h56M25 30h21m-21 10h14M8 59h48"/><circle cx="66" cy="41" r="15" class="fill"/><path d="M78 52l12 12m-31-23 5 5 9-11"/>'
    ];
    return `<svg class="etch" viewBox="0 0 100 70" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[i]}</svg>`;
  }
  function dataSystem() {
    const src = `assets/data-system-${lang}.svg`;
    const alt = t(
      'A task specifies a goal, starting state, constraints and acceptance criteria. Users can make or change requests, clarify their own wording or give feedback, including correcting a misunderstanding. Agents can ask questions or report progress. Each row follows one intent. The user returns to A in turn 4, revises it to A′ in turn 5, and discusses all three intents in turn 7. The environment includes the workspace, services, platform and changes during the task.',
      '工程任务定义目标、初始状态、工程约束和验收要求。用户可以提出或变更需求，澄清自己没说清的地方，或通过反馈纠正智能体的误解。智能体可以提问或汇报进展。示意图每行跟踪一项需求。用户在第 4 轮重提 A，第 5 轮将它改为 A′，第 7 轮同时谈到 A′、B 和 C。执行环境包括工作区、依赖与服务、平台配置和环境变化。'
    );
    // Narrow layouts use the three original panels from the 1700 × 956.25 artwork.
    const panels = [[10,510],[520,660],[1180,510]].map(([x,width]) =>
      `<svg viewBox="${x} 92 ${width} 758" aria-hidden="true" focusable="false">
        <image href="${src}" width="1700" height="956.25"/>
      </svg>`).join('');
    return `<figure class="data-system">
      <figcaption>
        <span>${t('Each task combines an engineering problem, a user interaction and an execution environment. In the illustration, each row follows one request and each column represents one turn. The user revisits A in turn 4 and changes it to A′ in turn 5.', '每个评测场景都由工程任务、用户与交互、执行环境共同构成。中栏示意图每行代表一项需求，每列代表一轮对话。用户在第 4 轮重提 A，第 5 轮将它改为 A′。')}</span>
        <a class="line-link" href="${src}" target="_blank" rel="noopener">${t('Open full diagram','查看原图')} <span aria-hidden="true">↗</span></a>
      </figcaption>
      <a class="system-art" href="${src}" target="_blank" rel="noopener" tabindex="-1" aria-label="${alt}">
        <img src="${src}" width="1600" height="900" alt="${alt}">
        <span class="system-panels">${panels}</span>
      </a>
    </figure>`;
  }
  function method(d) {
    const parts = [
      [t('Starting workspace','初始工作区'),t('Keep the original files, data and tools. In the instrument usage task, every agent starts with the same version of the microscope scheduling app.', '保留最初的代码、数据和工具。以仪器机时管理为例，每次评测都从同一版电镜机时调度台开始。')],
      [t('Original conversation','真实交互记录'),t('Trace how the developer asked for help and changed the brief. The user first requires a voucher to log microscope use, then makes it optional again.', '记录开发者怎样提出要求、纠正误解、改变主意。比如核销时先要求必选凭证，随后又改回可选。')],
      [t('Individual requirements','元需求'),d ? t(
        `The ${d.tasks} tasks contain ${num(d.total_atoms)} individually testable requirements.`,
        `${d.tasks} 道题共包含 ${num(d.total_atoms)} 条元需求，每条都可以单独验收。`
      ) : t('Each requirement can be checked separately.', '每条元需求都可以单独验收。')],
      [t('Test manual','测试手册'),t('Document steps and what counts as a failure. Without a voucher, the form should block submission in turn 9. In turn 10, staff should be able to save and reopen the record.', '写明检查步骤和失败条件。同样是不选凭证就提交，第 9 轮要确认表单拦下提交，第 10 轮要重新打开记录，核实保存成功。')]
    ];
    const row = xs => xs.map(([title,text],i)=>`<li>${figure(i)}<h4>${title}</h4><p>${text}</p></li>`).join('');
    return `<div class="method-board">
      <h3><span>A</span>${t('Developers work with AI to document each task','开发者与 AI 整理四份材料')}</h3>
      <ul class="parts">${row(parts)}</ul>
      <h3><span>B</span>${t('How the conversation unfolds','模拟用户和编程智能体怎样协作？')}</h3>
      <p class="bridge">${t('The task author turns the conversation into a plan for the simulator. The plan specifies when the simulated user introduces new requirements and when the system delivers files.', '出题人把原始对话整理成一份计划，写清模拟用户何时追加要求、系统何时投递文件。')}</p>
      <figure class="exchange">
        <div class="actors">
          <div class="participant">
            <h4>${t('Simulated user','模拟用户')}</h4>
            <p>${t('Sees the plan. Reads the reply and, when allowed, checks the files or tries the interface before following up.', '掌握后续计划。读过答复后，可以按权限检查文件或操作网页，再决定怎么追问。')}</p>
          </div>
          <div class="arrows">
            <p>${t('Ask or follow up','提出要求或继续追问')} <i aria-hidden="true"></i></p>
            <p><i aria-hidden="true"></i> ${t('Reply with progress','回复并展示进展')}</p>
          </div>
          <div class="participant">
            <h4>${t('Coding agent','编程智能体')}</h4>
            <p>${t('Works in an isolated copy of the project. It sees only the requests delivered so far. Future requests and the original chat stay hidden.', '在独立的项目副本里工作。只能看到已经送达的要求，看不到后续计划和开发者的原始对话。')}</p>
          </div>
        </div>
        <figcaption>
          ${figure(4)}
          <div><h4>${t('Evidence for review','留给评审的证据')}</h4>
          <p>${t('At each handoff, the system saves the agent’s reply and workspace files. Reviewers check each delivery against the requirements in effect at that turn. Once a feature passes, they retest it on subsequent turns for as long as the requirement remains active.', '每次交付时，系统留存答复和工作区文件。评审逐轮核对当前生效的元需求。只要元需求仍然生效，评审就会在后续轮次复测已通过的功能。')}</p></div>
        </figcaption>
      </figure>
    </div>`;
  }
  function closing() {
    return `<section class="ranking" id="leaderboard"><div class="wrap">
      ${heading(5,t('Model results','模型评测结果'))}
      <p class="soon" lang="en">Coming Soon</p>
    </div></section>
    <section id="citation" class="wrap cite">
      <div>${heading(6,t('Cite RealCodeBench','引用 RealCodeBench'))}
        <div class="cite-actions"><button class="action" id="copy" hidden>${t('Copy BibTeX','复制 BibTeX')}</button><a class="line-link" download href="assets/realcodebench.bib">${t('Download','下载')} .bib ↓</a></div>
        <p role="status" id="copy-status"></p>
      </div>
      <pre id="bib"><code>${t('Loading citation…','正在加载引用…')}</code></pre>
    </section>
    <footer><div class="wrap"><span>© 2026 RealCodeBench &nbsp; · &nbsp; Xiaohongshu | dots studio</span><a href="#top">${t('Back to top','回到顶部')} ↑</a></div></footer>`;
  }
  function chapters(video, playAt) {
    const opener = document.querySelector('.movie-links a[href$=".txt"]');
    const dlg = document.createElement('dialog');
    dlg.className = 'transcript';
    dlg.setAttribute('aria-labelledby','transcript-title');
    dlg.innerHTML = `<header><h2 id="transcript-title">${t('Transcript','视频文字稿')}</h2>
      <form method="dialog"><button aria-label="${t('Close','关闭')}" autofocus>×</button></form></header>
      <div class="script-body"></div>`;
    document.body.append(dlg);
    const body = dlg.querySelector('.script-body');
    const raw = opener.href;
    function fill(text) {
      body.replaceChildren();
      for (const entry of text.trim().split(/\r?\n\s*\r?\n/)) {
        const cue = entry.match(/^(\d{2}):(\d{2})[–-]\d{2}:\d{2}\s+([\s\S]+)$/);
        if (!cue) {
          const p = document.createElement('p');
          p.textContent = entry;
          body.append(p);
          continue;
        }
        const [,mm,ss,copy] = cue;
        const row = document.createElement('div');
        const go = document.createElement('button');
        go.textContent = '▶ ' + mm + ':' + ss;
        go.setAttribute('aria-label',t('Play from ','从此处播放 ') + mm + ':' + ss);
        go.onclick = () => {
          dlg.close();
          playAt(Number(mm)*60+Number(ss));
          video.scrollIntoView({block:'center'});
        };
        const p = document.createElement('p');
        const [title, ...lines] = copy.split(/\r?\n/);
        if (lines.length) {
          const strong = document.createElement('strong');
          strong.textContent = title;
          p.append(strong,lines.join(' '));
        } else p.textContent = title;
        row.append(go,p);
        body.append(row);
      }
      const link = document.createElement('a');
      link.href = raw;
      link.download = '';
      link.textContent = t('Download transcript','下载文字稿') + ' ↓';
      body.append(link);
    }
    let loading = false;
    opener.setAttribute('aria-haspopup','dialog');
    opener.textContent = t('Transcript','文字稿');
    opener.addEventListener('click', async e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      video.pause();
      dlg.showModal();
      dlg.scrollTop = 0;
      body.scrollTop = 0;
      if (body.childElementCount || loading) return;
      loading = true;
      body.textContent = t('Loading…','加载中…');
      const text = await read(raw, true);
      loading = false;
      if (text && /^00:00[–-]/m.test(text)) fill(text);
      else body.textContent = t('Could not load the transcript. Close and retry.', '文字稿加载失败，请关闭后重试。');
    });
    dlg.onclick = e => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dlg.close();
    };
  }
  function bind() {
    const menu = document.querySelector('#menu');
    const nav = document.querySelector('#nav');
    function setMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open',open);
    }
    menu.onclick = () => setMenu(!nav.classList.contains('open'));
    document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
    });
    document.addEventListener('focusin', event => {
      if (event.target !== menu && !nav.contains(event.target)) setMenu(false);
    });
    const video = document.querySelector('video');
    const button = document.querySelector('.play');
    video.tabIndex = -1;
    // Keep the poster and transcript independent of the full video download.
    const notice = document.querySelector('.movie-error');
    video.controls = false;
    button.hidden = false;
    let start = 0;
    let attempt = 0;
    function failed() {
      const hadFocus = document.activeElement === video;
      video.controls = false;
      video.tabIndex = -1;
      button.hidden = false;
      button.setAttribute('aria-label',t('Retry video','重试播放视频'));
      notice.textContent = t('Playback failed. Press play to retry or read the transcript below.', '播放失败。请按播放键重试，或阅读下方文字稿。');
      notice.hidden = false;
      if (hadFocus) button.focus({preventScroll:true});
    }
    video.addEventListener('error', () => { if (video.error) failed(); });
    video.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(video.duration)) {
        document.querySelector('#duration').textContent = ' · ' + Math.round(video.duration) + t(' s',' 秒');
      }
    });
    const playAt = async (seconds = 0) => {
      const request = ++attempt;
      start = seconds;
      notice.hidden = true;
      button.hidden = true;
      video.controls = true;
      video.tabIndex = 0;
      video.focus({preventScroll:true});
      try {
        if (video.error) video.load();
        video.currentTime = start;
        await video.play();
      } catch (error) {
        // Opening the transcript or switching chapters can interrupt a pending play.
        if (request === attempt && error.name !== 'AbortError') failed();
      }
    };
    button.onclick = () => playAt(start);
    chapters(video, playAt);
    const back = document.querySelector('#back-to-turn');
    document.querySelector('#rubrics').addEventListener('click', event => {
      const jump = event.target.closest('.ex-clip');
      if (!jump) {
        if (event.target.closest('button[aria-pressed]')) back.hidden = true;
        return;
      }
      back.hidden = false;
      back.textContent = t('Back to ', '回到') + jump.dataset.turnLabel + t(' checks ↓','验收示例 ↓');
      back.onclick = () => {
        video.pause();
        back.hidden = true;
        jump.focus({preventScroll:true});
        const body = jump.closest('.ex-body');
        const offset = jump.getBoundingClientRect().bottom - body.getBoundingClientRect().top;
        (offset < innerHeight - 88 ? body : jump).scrollIntoView({block:'start'});
      };
      playAt(Number(jump.dataset.start));
      const short = window.matchMedia('(orientation:landscape) and (max-height:500px)').matches;
      document.querySelector('.movie').scrollIntoView({block:short ? 'start' : 'center'});
    });
    video.onplay = () => {video.controls = true; button.hidden = true;};
    const switcher = document.querySelector('.lang');
    // Follow the visual order when tabbing, including when a phone rotates.
    const compact = matchMedia('(max-width:51.25rem)');
    function orderNavigation() {
      const focused = document.activeElement === switcher;
      if (compact.matches) menu.before(switcher);
      else nav.after(switcher);
      if (focused) switcher.focus({preventScroll:true});
    }
    orderNavigation();
    compact.addEventListener('change', orderNavigation);
    function syncLanguageLink(event) {
      const target = new URL(location.href);
      target.searchParams.set('lang',t('zh','en'));
      const reached = Array.from(document.querySelectorAll('main > section[id], #assessment, #scoring, .dist h3[id], .dist-rest[open] h4[id], #personas, #profile-distributions, #profile-combinations'))
        .filter(element => element.getBoundingClientRect().top < 165);
      // Parallel columns share a top edge on desktop. Preserve the named
      // column so the same link also lands on the right list on mobile.
      const last = reached.at(-1);
      const row = last?.matches('.dist-rest h4')
        ? reached.filter(item => item.matches('.dist-rest h4') && item.offsetTop === last.offsetTop)
        : [];
      const current = row.find(item => item.id === location.hash.slice(1)) || row[0] || last;
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      const section = atBottom
        ? (location.hash === '#leaderboard' && document.querySelector('#leaderboard').getBoundingClientRect().bottom > 70 ? 'leaderboard' : 'citation')
        : current?.id;
      // Reverse tabbing to the header can scroll past the current task.
      const fromTask = location.hash === '#rubrics' && target.searchParams.has('case') &&
        event.detail === 0 && switcher.matches(':focus-visible');
      target.hash = section || (fromTask ? 'rubrics' : '');
      const picked = document.querySelector('[data-ex-task][aria-pressed=true]');
      const step = document.querySelector('[data-ex-turn][aria-pressed=true]')?.dataset.exTurn;
      if (picked && (section === 'rubrics' || picked !== document.querySelector('[data-ex-task]') || step !== '0')) {
        target.searchParams.set('case', picked.dataset.exTask);
        target.searchParams.set('step', step);
      } else {
        target.searchParams.delete('case');
        target.searchParams.delete('step');
      }
      const trajectory = document.querySelector('#scoring input:checked')?.value;
      if (trajectory && trajectory !== 'fixed') target.searchParams.set('trajectory', trajectory);
      else target.searchParams.delete('trajectory');
      switcher.href = target.href;
    }
    switcher.addEventListener('focus', syncLanguageLink);
    switcher.addEventListener('pointerdown', syncLanguageLink);
    switcher.addEventListener('click', syncLanguageLink);
  }
  async function citation() {
    const bib = await read('assets/realcodebench.bib',true);
    const code = document.querySelector('#bib code');
    if (!bib || !bib.trim().startsWith('@')) {
      code.textContent = t('Citation unavailable. Try the .bib download.', '暂时无法显示引用，可尝试下载 .bib 文件。');
      return;
    }
    code.textContent = bib;
    document.querySelector('#copy').hidden = false;
    document.querySelector('#copy').onclick = async () => {
      const msg = document.querySelector('#copy-status');
      try {
        await navigator.clipboard.writeText(bib);
        msg.textContent = t('Copied to clipboard.','已复制到剪贴板。');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(document.querySelector('#bib code'));
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        msg.textContent = t('Text selected. Use your copy shortcut.','已选中文字，请用快捷键复制。');
      }
    };
  }
  async function read(path, asText=false) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(path, {signal:controller.signal});
      if (!response.ok) return null;
      return await (asText ? response.text() : response.json());
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  const unavailable = () => `<p class="unavailable">${t('This section could not load.','此部分加载失败。')} <button type="button" data-reload>${t('Reload page','重新加载页面')}</button></p>`;
  function panel(render) {
    try {
      return render() || unavailable();
    } catch (error) {
      console.warn(error);
      return unavailable();
    }
  }
  function showLinkedTask(restoreFocus = false) {
    const list = document.getElementById('example-list');
    const request = list.querySelector('.ex-ask');
    const turn = list.querySelector('[data-ex-turn][aria-pressed=true]');
    if (!request || !turn) return;
    // Include as much context as fits above the request, even on a short screen.
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const bounds = request.getBoundingClientRect();
    const minTop = bounds.top + Math.min(120, bounds.height) + padding + 12 - innerHeight;
    const anchor = [list, list.querySelector('.ex-story'), list.querySelector('.ex-rail')]
      .find(el => el.getBoundingClientRect().top >= minTop) || turn;
    anchor.scrollIntoView();
    if (restoreFocus) {
      const task = list.querySelector('[data-ex-task][aria-pressed=true]');
      (anchor === list ? task : turn).focus({preventScroll:true});
    }
  }
  function examples(data) {
    document.querySelector('#example-list').innerHTML = panel(() => window.renderExamples(data,lang));
    const select = window.bindExamples?.(data,lang,(id, step, changedTask) => {
      const target = new URL(location.href);
      target.searchParams.set('case',id);
      target.searchParams.set('step',String(step));
      target.hash = 'rubrics';
      // Keep one history entry per task, even when readers compare many turns.
      const push = changedTask || location.hash !== '#rubrics';
      try {
        if (push) history.pushState(null, '', target);
        else history.replaceState(history.state, '', target);
      } catch {
        // Some embedded viewers disallow history writes. The controls still work.
      }
    });
    if (!select) return;
    const restore = event => {
      const params = new URLSearchParams(location.search);
      if (!select(params.get('case'),params.get('step'))) return;
      document.querySelector('#back-to-turn').hidden = true;
      if (event && location.hash === '#rubrics') {
        // The browser may restore a position saved for a taller example.
        requestAnimationFrame(() => {
          if (location.hash === '#rubrics') showLinkedTask(true);
        });
      }
    };
    restore();
    window.addEventListener('popstate', restore);
  }
  async function render() {
    document.documentElement.lang = t('en','zh-CN');
    if (zh) document.title = 'RealCodeBench — 真实开发场景中的编程智能体评测';
    const loading = t('Loading…','正在加载…');
    root.id = 'top';
    root.innerHTML = `${header()}<main id="main">${hero()}
      <section class="wrap block" id="rubrics">
        ${heading(1,t('Has the user changed the request?','再谈同一件事，要求变了吗？'),loading)}
        <div id="example-list"></div>
      </section>
      <section class="mint block" id="framework"><div class="wrap">
        ${heading(2,t('From a real conversation to a repeatable test','怎样把一次真实协作变成可重复的评测？'))}
        <div id="method">${method(null)}</div>
        <div id="plan-summary"></div>
        <section id="assessment" class="method-board" aria-labelledby="assessment-title">
          <h3 id="assessment-title"><span>C</span>${t('How reviewers check and score the work', '如何验收和计分？')}</h3>
          <div id="evidence">${loading}</div>
          <section id="scoring" aria-labelledby="scoring-title"></section>
        </section>
      </div></section>
      <section class="white block" id="dataset"><div class="wrap">
        ${heading(3,t('Three dimensions of a benchmark task', '三维数据体系'))}
        ${dataSystem()}
        <div id="distribution">${loading}</div>
      </div></section>
      <section class="white block" id="rigor"><div class="wrap">
        ${heading(4,t('User Characteristics', '用户特征'))}
        <div id="study">${loading}</div>
      </div></section>
      ${closing()}</main>`;
    window.mountScoring(document.querySelector('#scoring'), lang, url.searchParams.get('trajectory'));
    bind();
    root.addEventListener('click', event => {
      if (event.target.closest('[data-reload]')) location.reload();
    });
    // Resolve deep links as sections arrive, but never pull a reader back after they move on.
    const navigation = new AbortController();
    const signal = navigation.signal;
    const stopAligning = () => navigation.abort();
    for (const event of ['pointerdown', 'wheel', 'keydown', 'touchstart']) {
      document.addEventListener(event, stopAligning, {signal, passive:true, capture:true});
    }
    const align = () => {
      if (!location.hash || signal.aborted) return;
      const selected = document.querySelector('[data-ex-task][aria-pressed=true]');
      const linkedTask = location.hash === '#rubrics' && selected &&
        selected.dataset.exTask === url.searchParams.get('case');
      if (linkedTask) return showLinkedTask();
      const target = document.getElementById(location.hash.slice(1));
      const labels = target?.closest('.dist-rest');
      if (labels) labels.open = true;
      target?.scrollIntoView();
    };
    const cite = citation();
    const proof = read('assets/data/assessment.json').then(assessment => {
      if (assessment) document.querySelector('#plan-summary').innerHTML = panel(() =>
        `<p class="plan-note">${t(`${assessment.modes.adaptive} tasks allow follow-up questions. One takes a single turn. Actual conversations can be longer or shorter than planned.`, `${assessment.modes.adaptive} 道题允许动态追问，另有 ${assessment.modes.single_turn} 道单轮题。实际对话可能比计划更长或更短。`)}</p>`);
      document.querySelector('#evidence').innerHTML = assessment
        ? panel(() => window.renderEvidence(assessment, lang)) : unavailable();
    });
    const data = await read('assets/data/site-data.json');
    const d = data?.fig2c?.v6_layers?.D;
    const intro = document.querySelector('#rubrics .chapter p');
    if (d) {
      const strip = document.querySelector('.numbers');
      strip.innerHTML = metrics(d);
      strip.hidden = false;
      intro.textContent = t(
        `Users revise a requirement in ${d.tasks_with_revisions} of the ${d.tasks} tasks.`,
        `${d.tasks} 道题中，有 ${d.tasks_with_revisions} 道涉及需求修订。`);
    } else {
      intro.remove();
    }
    examples(d ? data : null);
    if (d) document.querySelector('#method').innerHTML = method(d);
    document.querySelector('#distribution').innerHTML = d ? panel(() => window.renderDistribution(data,lang)) : unavailable();
    document.querySelector('#study').innerHTML = d ? panel(() => window.renderStudy(data,lang)) : unavailable();
    align();
    await Promise.all([proof, cite]);
    align();
    stopAligning();
  }
  render().catch(err => {
    console.error(err);
    root.innerHTML = `<p class="waiting">${t('The page could not load.','页面加载失败。')} <a href="">${t('Reload','重新加载')}</a> · <a href="${film}.mp4">${t('Watch the film','观看视频')}</a></p>`;
  });
})();
