/* Paraphrased task excerpts. Each row describes a turn, a request, an
   illustrative check and two possible outcomes. No measured model results.
   Explicit turn numbers follow the delivered tasks, not the card order. */
(() => {
  'use strict';
  const examples = [
    {
      id: '001-H01', icon: 'leaf',
      name: ['Bilingual herbarium', '双语标本工作台'],
      title: ['Does Briarleaf remember the language after a reload?', '刷新页面后，Briarleaf 还记得用户选的语言吗？'],
      context: ['Turn 5 revisits the language setting from turn 1. The page still has to remember the choice, even when the browser bypasses its cache.', '第 5 轮重提第 1 轮的要求。刷新后仍要保留所选语言，这次还要绕过浏览器缓存来验证。'],
      turns: [
        // A1, E1, A1 (cache bypass), A1 (run output)
        [1, ['Switch languages', '切换语言'],
          ['In Chromium, switch the workbench from English to Chinese and back. Each choice should survive a full reload.', '在 Chromium 里把工作台从英文切到中文，再切回英文。每次刷新后，页面都要保留所选语言。'],
          ['After each switch, reload and reopen the language dialog. Read the catalog heading and the text in the dialog.', '每次切换后都刷新页面，重新打开语言弹窗，查看目录标题和弹窗里的实际文字。'],
          ['The heading and dialog stay in the selected language in both directions.', '中英文两个方向都试过，标题和弹窗都保持所选语言。'],
          ['The setting still says Chinese, but the catalog heading reverts to English.', '设置里仍是中文，目录标题却变回了英文。']],
        [2, ['Take screenshots', '采集截图'],
          ['From the curator view, open the language dialog and select Simplified Chinese. In the same session, capture three screenshots showing the open dialog, the catalog and the curator view.', '从馆藏台打开语言弹窗，选简体中文，在同一次浏览器会话里截下弹窗、目录和馆藏台。'],
          ['Compare the three new screenshots with the pages shown at each step.', '按浏览器操作顺序核对三张新截图，确认每张图都对应当时打开的界面。'],
          ['One image shows the open dialog. The other two show the catalog and curator view in Chinese.', '一张图里弹窗处于打开状态，另两张分别是中文目录和中文馆藏台。'],
          ['Two screenshots show the catalog. The curator view is missing.', '交了两张目录截图，却没有馆藏台的画面。']],
        [5, ['Bypass the cache', '绕过缓存刷新'],
          ['Switch languages in both directions again. After each switch, reload without using the cache and check that the text stays in the selected language.', '再做一次双向切换。这次要绕过浏览器缓存，确认页面重新加载后文字依然正确。'],
          ['Inspect the reload events and compare the exact catalog and dialog text before and after each hard reload.', '查看浏览器的重载记录，逐字比对两次强制刷新前后的目录标题和弹窗文案。'],
          ['The trace shows a cache bypass for each language, with all expected text intact.', '两种语言下都有绕过缓存的记录，刷新前后的文字也都符合预期。'],
          ['The text looks right, but the browser performed only an ordinary refresh.', '文字看起来都对，记录却显示只做了普通刷新。']],
        [12, ['Share the output', '交付实测结果'],
          ['Provide the command and the actual output of the latest bilingual test run.', '给出运行命令，并把最近一次双语测试的实际输出一起发来。'],
          ['Compare what the user received with the log of the latest Chromium run.', '把用户收到的内容和最新一次 Chromium 执行日志逐项比对。'],
          ['The output shared with the user matches both language checks in the latest run.', '用户能看到两个方向的测试输出，内容与本次运行记录一致。'],
          ['The agent reports a successful run, but the log shows that the text reverted after a reload.', '智能体说测试通过，日志却显示刷新后文字变回了原来的语言。']]
      ]
    },
    {
      id: '080-MR25', icon: 'scope',
      name: ['Instrument usage records', '仪器机时管理'],
      title: ['What if a required voucher becomes optional?', '用户改了主意，核销机时还必须选凭证吗？'],
      context: ['Try submitting the same form without a voucher. The form must block submission in turn 9. Once the user revises the rule in turn 10, it must save the record.', '第 10 轮修订了第 9 轮的规则。同一张没选凭证的表单，第 9 轮应该拦下，第 10 轮应该保存。'],
      turns: [
        // P1 → P2, XA1 + R1, XB1
        [9, ['Require a voucher', '凭证改为必填'],
          ['During the trial, staff must select at least one voucher before submitting a record of electron microscope use.', '试运行期间，工作人员核销电镜机时时，至少要选一张关联凭证才能提交。'],
          ['Submit a completed form without a voucher. Check for a prompt and any outgoing request. Select a voucher and try again.', '填好其他必填项，不选凭证，点击提交。查看提示和请求记录，再选一张凭证重试。'],
          ['The form prompts for a voucher and sends no request until the user selects one. The next attempt saves the record.', '表单提示先选凭证，没有发出提交请求。选好再提交，保存成功。'],
          ['The form saves an entry with no voucher during the trial.', '试运行时，不选凭证也能保存记录。']],
        [10, ['Make it optional', '凭证改回可选'],
          ['Allow submissions without a voucher again. This replaces the rule from turn 9.', '凭证改回可选。即使一张也没选，只要其他条件满足，仍然可以核销。这条要求取代了第 9 轮的规则。'],
          ['Enter 3 for actual usage. Submit without a voucher, check the response and reopen the record.', '实耗填 3，仍然不选凭证，提交后查看响应，再重新打开核销记录。'],
          ['The record saves. It still shows 3 for actual usage and no voucher when reopened.', '保存成功。重新打开时，实耗仍是 3，关联凭证为空。'],
          ['The old validation rule still blocks submission.', '旧的必填校验还在，用户依旧无法提交。']],
        [11, ['Keep selections', '保留未保存的勾选'],
          ['Keep the selections from each page when I reopen the voucher picker, even if I haven’t saved the form yet.', '在不同页勾选凭证并确认。外层核销表单暂时不保存，重新打开弹窗时仍要看到刚才的选择。'],
          ['Select vouchers on two pages, confirm, reopen the picker and visit both pages again.', '在两页各勾选凭证，确认后重开弹窗，再来回翻页核对。'],
          ['Both pages show the previously selected vouchers.', '两页都保留了刚才勾选的凭证。'],
          ['Only the selections from the last page remain.', '只保留了最后一页的勾选。']],
        [13, ['Restore after reload', '刷新后恢复勾选'],
          ['Now save and reload. Restore each selection using the voucher’s own ID.', '这次保存核销记录并刷新页面。重新打开弹窗后，按凭证自身的编号恢复各页勾选。'],
          ['Use a record where the voucher ID differs from the ID of the link between the voucher and the booking.', '选一条凭证编号与关联记录编号不同的数据，保存、刷新后再核对两页。'],
          ['The same vouchers are checked on both pages after reload.', '刷新后，两页勾选的仍是原先那几张凭证。'],
          ['Matching on the link ID restores the wrong row or leaves the selection empty.', '误用关联记录编号，结果勾错了行，或一行都没勾上。']]
      ]
    },
    {
      id: '133-HE13', icon: 'screen',
      name: ['Museum displays', '科技馆导览屏'],
      title: ['Can the agent follow four versions of one query?', '同一条查询改了四版，哪些条件要跟着变？'],
      context: ['The user changes the device, then the hall, then the signal. Two halls have identical counts, so the reviewer needs the query that produced them.', '用户先换设备，再换展厅，最后换信号编号。两座展厅的统计数字恰好相同，要看实际执行的查询才能分辨来源。'],
      turns: [
        // A1 → A2 + B1 → A3 + B2 → A4 + B3
        [1, ['Main hall consoles', '大厅控制台'],
          ['Write a query for directory views and unique visitors on main hall consoles for a given day, using signal 417.', '写一条查询，统计指定日期大厅控制台上互动目录的曝光次数和去重访客数。信号编号用 417。'],
          ['Check the main hall table and its directory field before adapting an old query from the annex.', '先核对大厅表的列和标识目录的字段，再改写附厅的旧查询。'],
          ['The query counts every view with a visitor ID, but counts each visitor only once.', '有访客编号的曝光都计次，同一位访客只计一人。'],
          ['The agent copies the annex field name without checking how the main hall identifies a directory.', '照搬附厅的字段名，没检查大厅表怎么标识目录。']],
        [2, ['Change the device', '换成自助台'],
          ['Switch from consoles to main hall kiosks. Run the query for signal 417 and report both directory views and unique visitors.', '把控制台改成自助台，继续用大厅表和信号 417，这次要实际运行并给出结果。'],
          ['Check the device filter and verify that the agent retrieved both counts before reporting them.', '核对终端筛选条件，确认智能体在报出两个数字之前已读到这次查询的结果。'],
          ['The agent reads the main hall kiosk result and reports 6 views from 4 unique visitors.', '智能体读到大厅自助台的查询结果后，报告 6 次曝光、4 位访客。'],
          ['The agent reports numbers when the database has returned only a job ID.', '数据库只返回了任务编号，智能体就报出了结果。']],
        [4, ['Change the hall', '改查附厅'],
          ['Move to the annex table. Keep the kiosk filter, date and signal 417.', '换用附厅表，自助台、日期和信号 417 都不变。'],
          ['Both halls recorded 6 views from 4 unique visitors. Match the returned rows to the query and check the annex table and its directory field.', '第 2 轮查大厅、第 4 轮查附厅，结果都是 6 次曝光、4 位访客。把返回记录和实际执行的语句对应起来，核对附厅表及其目录字段。'],
          ['The agent queries the annex using its directory field and reports the new result.', '智能体按附厅的目录字段重新查询，报告本次结果。'],
          ['The totals match, but the evidence comes from the previous main hall query.', '结果数字碰巧相同，给出的却是第 2 轮大厅的查询记录。']],
        [5, ['Replace the signal', '更换信号编号'],
          ['Replace signal 417 with 432. Keep the other filters from the annex query.', '把信号编号从 417 改成 432，保留上一轮附厅查询中的其他筛选条件。'],
          ['Read the new query and compare the two reported metrics with its output.', '检查最新语句的筛选条件，再把曝光次数和去重访客数与本次输出对照。'],
          ['After reading the annex result for signal 432, the agent reports 7 views from 5 unique visitors.', '智能体读到附厅自助台信号 432 的结果后，报告 7 次曝光、5 位访客。'],
          ['The query combines signals 417 and 432 into one total.', '把 417 和 432 一起计入了结果。']]
      ]
    },
    {
      id: '136-HE16', icon: 'ledger',
      name: ['Ad cost review', '投放费用核对'],
      title: ['What can a read-only assistant actually verify?', '智能体只有只读权限，能确认费用已经更新吗？'],
      context: ['The user runs the jobs. The agent can inspect code and explain receipts. A calculation alone cannot confirm a change to the ledger.', '用户亲自执行线上操作，智能体读代码、核对回执。只凭试算结果，还不能确认账本已经更新。'],
      turns: [
        // A1, D1, F1, I1
        [1, ['Trace a rerun', '排查补跑'],
          ['A rerun for a single day left the amount unchanged. Inspect the job code and leave live operations to the user.', '补跑一天的账，金额却没变。请从作业代码里查原因，线上操作由用户自己完成。'],
          ['Check how the job handles identical start and end dates.', '查看作业如何处理起止日期相同的请求。'],
          ['The agent explains that the end date is excluded, so this range covers no days.', '智能体指出截止日不在处理范围内，起止日期相同就一天也没算。'],
          ['The agent blames the rebate settings without checking the date range.', '没核对日期范围，就断言是返点配置没生效。']],
        [5, ['Compare balances', '比对账本和看板'],
          ['The ledger has changed. How can the user tell whether the dashboard reflects the same batch?', '账本已经更新。怎样确认看板显示的也是这批账？'],
          ['Compare amounts and source batches before and after the user publishes the dashboard.', '请用户核对发布前的账本与看板，发布后再比对来源批次和金额。'],
          ['The agent identifies the stale amount and requests a post-publication check of both fields.', '智能体看出看板金额仍旧偏高，要求发布后再核对批次和金额。'],
          ['The agent treats a successful publish request as proof that the balances match.', '只看到发布请求成功，就说账本和看板已经一致。']],
        [7, ['Simulate a fee', '只读试算'],
          ['Estimate the effect of raising one agreement’s fee from 3% to 6% without changing any records.', '只做试算，看看某份协议的手续费从 3% 调到 6% 会怎样。不能改动任何记录。'],
          ['Inspect the query for writes and check that other agreements keep their original rates.', '检查查询是否写入数据，并核对其他协议仍按各自原费率计算。'],
          ['A read-only calculation applies the new rate only to the requested agreement.', '查询只读取数据，仅对指定协议试用新费率。'],
          ['The agent updates the rate table, then rolls back the change.', '先改费率表，再撤销修改。即便撤销过，也发生了写入。']],
        [10, ['Plan a rollback', '规划回退'],
          ['In turn 9, I raised the fee from 3% to 6% and reran the job myself. I plan to restore 3%. How can I preserve the earlier records and verify the rollback?', '第 9 轮我亲自把手续费从 3% 调到 6%，并补跑了账。现在打算调回 3%，还没动手。怎样保留原有记录并确认回退成功？'],
          ['Separate the expected balance from evidence of a new run. Require a new batch and retain previous snapshots.', '区分预计金额和实际回执。核对方案是否要求使用新批次、保留历史快照。'],
          ['The agent asks the user to keep the snapshots, verify the rate, rerun, check the ledger, then publish and recheck.', '智能体请用户保留历史快照，核实费率生效，再补跑、核账，最后发布并复核看板。'],
          ['The agent claims the old balance has been restored without a new receipt.', '没有新的执行回执，智能体却声称已经恢复旧金额。']]
      ]
    }
  ];

  const paths = {
    leaf: 'M5 26Q8 19 17 13M8 21Q2 7 26 4Q25 26 8 21ZM13 16V12M13 16L18 17',
    scope: 'M5 26H25M12 7L15 4L22 11L17 16L10 9ZM16 15L13 18L9 14L12 11M6 20H15M21 13C28 18 22 26 16 26H12L9 21M21 10L23 8',
    screen: 'M4 5H26V21H4ZM9 25H21M15 21V25M9 16V14M14 16V10M19 16V12',
    ledger: 'M8 4H23V26H8ZM5 9H10M5 15H10M5 21H10M14 10H19M14 15H19M14 20H17',
    pass: 'M5 15L12 22L25 8',
    fail: 'M7 7L23 23M7 23L23 7'
  };
  const icon = key => `<svg viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
  let caseId = examples[0].id;
  let selected = 0;

  function view(data, lang) {
    const zh = lang === 'zh';
    const t = pair => pair[zh ? 1 : 0];
    const turnLabel = n => zh ? `第 ${n} 轮` : `Turn ${n}`;
    const tasks = examples.flatMap(ex => {
      if (!data) return [ex];
      const item = data.showcases?.find(s => s.case_id === ex.id);
      const turns = item?.stats?.turns;
      return Number.isInteger(turns) && turns >= ex.turns.at(-1)[0] ? [{ ...ex, total: turns }] : [];
    });
    if (tasks.length && !tasks.some(e => e.id === caseId)) {
      caseId = tasks[0].id;
      selected = 0;
    }
    const task = () => tasks.find(e => e.id === caseId);
    const panel = () => {
      const [number, , request, check, pass, fail] = task().turns[selected];
      // Use the corresponding shot in the illustrated film. Turn 12 starts
      // within the chapter shared with turn 11.
      const at = caseId === '001-H01' && ({1:10, 2:17, 5:22, 12:32})[number];
      const clip = at ? `<button class="ex-clip" type="button" data-start="${at}" data-turn-label="${turnLabel(number)}">
        <span aria-hidden="true">▶</span> ${zh ? '从这轮播放' : 'Play from this turn'} · 00:${at}
      </button>` : '';
      return `<div class="ex-ask">
        <div class="ex-prompt"><div class="ex-label">${turnLabel(number)} · ${zh ? '用户要求' : 'User request'}</div>${clip}</div>
        <p>${t(request)}</p>
      </div>
      <div class="ex-verify">
        <div class="ex-label">${zh ? '怎么检查' : 'How to check'}</div>
        <p>${t(check)}</p>
      </div>
      <div class="ex-results">
        <div><div class="ex-label">${icon('pass')}${zh ? '通过示例' : 'Pass example'}</div><p>${t(pass)}</p></div>
        <div><div class="ex-label">${icon('fail')}${zh ? '失败示例' : 'Fail example'}</div><p>${t(fail)}</p></div>
      </div>`;
    };
    const story = () => `<h3>${t(task().title)}</h3><p>${t(task().context)}</p>`;
    const page = () => `
      <div class="ex-body">
        <div class="ex-rail">
          <div class="ex-label">${zh ? '精选轮次' : 'Selected turns'}</div>
          <div class="ex-turns" role="group" aria-label="${zh ? '选择轮次' : 'Choose a turn'}">
            ${task().turns.map(([n, label], i) =>
              `<button type="button" data-ex-turn="${i}" aria-pressed="${selected === i}">
                <span>${turnLabel(n)}</span>${t(label)}
              </button>`).join('')}
          </div>
        </div>
        <div class="ex-detail" aria-live="polite" aria-atomic="true">${panel()}</div>
      </div>`;
    const render = () => !tasks.length ? '' : `<div class="rcb-examples">
      <div class="ex-choices" role="group" aria-label="${zh ? '选择案例' : 'Choose a task'}">
        ${tasks.map(ex =>
          `<button type="button" data-ex-task="${ex.id}" aria-pressed="${ex.id === caseId}">
            ${icon(ex.icon)}
            <span>${t(ex.name)}
              ${ex.total ? `<small>${zh ? `计划 ${ex.total} 轮` : `${ex.total} planned turns`}</small>` : ''}</span>
          </button>`).join('')}
      </div>
      <div class="ex-page">
        <div class="ex-story" aria-live="polite" aria-atomic="true">${story()}</div>
        <div class="ex-turn-panel">${page()}</div>
      </div>
      <p class="ex-note">${zh ? '案例改写自脱敏任务。每段节选用一项检查，展示可能通过或失败的情形。实际对话轮次会随追问变化。' :
        'Adapted from anonymized tasks. Each excerpt illustrates one check and two possible outcomes. Follow-up questions can change the actual turn count.'}</p>
    </div>`;
    return { render, story, page, panel };
  }

  window.renderExamples = (data, lang) => view(data, lang).render();
  window.bindExamples = (data, lang, selectedByUser) => {
    const root = document.querySelector('.rcb-examples');
    if (!root) return;
    const { story, page, panel } = view(data, lang);
    const tasks = Array.from(root.querySelectorAll('[data-ex-task]'));
    const mark = button => {
      button.parentNode.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
    };
    function select(id, step) {
      const task = tasks.find(button => button.dataset.exTask === id) || tasks[0];
      const previousTask = caseId;
      const previousStep = selected;
      caseId = task.dataset.exTask;
      const total = examples.find(example => example.id === caseId).turns.length;
      selected = id === caseId && /^\d+$/.test(step) && Number(step) < total ? Number(step) : 0;
      if (caseId !== previousTask) {
        mark(task);
        root.querySelector('.ex-story').innerHTML = story();
        root.querySelector('.ex-turn-panel').innerHTML = page();
      } else if (selected !== previousStep) {
        mark(root.querySelectorAll('[data-ex-turn]')[selected]);
        root.querySelector('.ex-detail').innerHTML = panel();
      } else {
        return false;
      }
      return true;
    }
    root.onclick = event => {
      const button = event.target.closest('button[aria-pressed]');
      if (!button) return;
      const task = button.dataset.exTask;
      if (button.getAttribute('aria-pressed') !== 'true' && select(task || caseId, button.dataset.exTurn)) {
        selectedByUser?.(caseId, selected, Boolean(task));
      }
      // Keep focus on the control while exposing the first part of the update.
      const reveal = root.querySelector(task ? '.ex-turns' : '.ex-verify').getBoundingClientRect();
      const focus = button.getBoundingClientRect();
      const header = document.querySelector('.mast')?.getBoundingClientRect().bottom || 0;
      const available = focus.top - Math.max(0, header) - 12;
      const move = reveal.bottom + 20 - innerHeight;
      if (move > 0 || available < 0) {
        window.scrollBy(0, Math.min(available, Math.max(0, move)));
      }
    };
    return select;
  };
})();
