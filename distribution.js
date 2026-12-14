/* Aggregate task coverage and user turn distributions. Counts come from site-data.json. */
(() => {
  'use strict';
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  window.renderDistribution = function renderDistribution(data, lang) {
    const zh = lang === 'zh';
    const t = (cn, en) => zh ? cn : en;
    const name = item => t(item.label_zh, item.label_en);
    const n = data.meta.tasks;
    const groups = data.fig2a;
    const {env, original_turns: original, v6_layers: {D: benchmark}} = data.fig2c;
    const format = value => value.toLocaleString('en-US');
    const countLabel = value => `<b>${value}<span class="dist-sr">${t(' 题', value === 1 ? ' task' : ' tasks')}</span></b>`;

    // Each track spans the entire cohort. A task can carry more than one label.
    function strip(label, count) {
      return `<li><div class="dist-line"><span>${escape(label)}</span>
        <b>${count}<small>${t('题', count === 1 ? ' task' : ' tasks')}</small></b></div>
        <span class="dist-track" aria-hidden="true"><i style="width:${count / n * 100}%"></i></span></li>`;
    }

    function ranking(key, id, heading, finding) {
      const {items, total_labels} = groups[key];
      const sorted = [...items].sort((a, b) => b.count - a.count);
      const cutoff = sorted[Math.min(7, sorted.length - 1)].count;
      const leaders = sorted.filter(item => item.count >= cutoff);
      const others = sorted.slice(leaders.length);
      return {
        main: `<article>
          <div class="dist-line"><h4>${heading}</h4><small>${t(`共 ${total_labels} 类`, `${total_labels} labels`)}</small></div>
          <p>${finding}</p>
          <ul role="list" class="dist-strips">${leaders.map(item => strip(name(item), item.count)).join('')}</ul>
        </article>`,
        remaining: others.length,
        rest: others.length ? `<article>
          <h4 id="dist-${id}">${heading}</h4>
          <ul role="list">${others.map(item => `<li><span>${escape(name(item))}</span>
            ${countLabel(item.count)}</li>`).join('')}</ul>
        </article>` : ''
      };
    }

    const buckets = Object.keys(benchmark.turn_buckets);
    const series = [
      [t('开发者对话', 'Developer conversations'), original],
      [t('评测计划', 'Evaluation plans'), benchmark]
    ];
    const max = Math.ceil(Math.max(...series.flatMap(([, layer]) => Object.values(layer.turn_buckets))) / 10) * 10;
    function histogram() {
      const legend = series.map(([title, layer], index) =>
        `<span><i class="dist-series-${index}" aria-hidden="true"></i>${title}
          <small>${t(`共 ${format(layer.total_turns)} 轮 · 中位数 ${layer.median_turns} 轮`, `${format(layer.total_turns)} turns · median ${layer.median_turns}`)}</small></span>`
      ).join('');
      const bars = buckets.map(bucket => {
        const label = bucket.replace('-', '–');
        const values = series.map(([title, layer], index) => {
          const count = layer.turn_buckets[bucket];
          return `<div class="dist-series-${index}" style="--share:${100 * count / max}%">
            <span><span class="dist-sr">${title} </span>${count}<span class="dist-sr">${t('题', count === 1 ? ' task' : ' tasks')}</span></span></div>`;
        }).join('');
        return `<li><span>${label}<span class="dist-sr">${t(' 轮', ' turns')}</span></span>${values}</li>`;
      }).join('');
      const ticks = Array.from({length: max / 10 + 1}, (_, i) =>
        `<span style="bottom:${100 * i * 10 / max}%">${10 * i}</span>`).join('');
      return `<div class="dist-legend">${legend}</div>
        <div class="dist-plot"><div class="dist-axis" aria-hidden="true">${ticks}</div><ul role="list">${bars}</ul></div>`;
    }

    const runtime = groups['运行平台'];
    const statuses = new Set(['平台未注明', '不适用']);
    const platforms = runtime.items.filter(item => !statuses.has(item.label_zh))
      .sort((a, b) => b.count - a.count);
    const technologies = data.top_tech_stack.filter(item => item.count >= 5).map(item =>
      `<li>${escape(item.name)} <b>${item.count}${t(' 题',' tasks')}</b></li>`).join('');
    const tasksWith = (key, label) => groups[key].items.find(i => i.label_zh === label).count;
    const singletons = groups['工程岗位'].items.filter(i => i.count === 1).length;
    const research = tasksWith('应用领域大类', '科学研究');
    const noCode = n - tasksWith('交付物细项', '源代码');
    const linux = tasksWith('运行平台', 'Linux');
    const unspecified = tasksWith('运行平台', '平台未注明');
    const na = tasksWith('运行平台', '不适用');
    const ranks = [
      ranking('工程岗位', 'roles', t('工程岗位', 'Engineering roles'),
        t(`有 ${singletons} 种岗位只在一道题中出现。`, `${singletons} roles appear in just one task each.`)),
      ranking('应用领域大类', 'domains', t('应用领域', 'Application domains'),
        t(`科学研究最常见，涉及 ${research} 题。`, `Scientific research leads with ${research} tasks.`)),
      ranking('交付物细项', 'deliverables', t('交付物', 'Deliverables'),
        t(`有 ${noCode} 题未将源代码列为交付物。`, `${noCode} tasks do not list source code as a deliverable.`)),
    ];
    const remaining = ranks.reduce((sum, r) => sum + r.remaining, 0);
    const headings = [
      ['dist-work', t('工程任务', 'Engineering tasks'), t('岗位、领域、交付物', 'Roles, domains and deliverables')],
      ['dist-turns', t('交互过程', 'Interactions'), t('交互轮数与用户设定', 'User turns and profiles')],
      ['dist-environment', t('执行环境', 'Environments'), t('开发工作区与运行平台', 'Workspaces and target platforms')]
    ];
    const index = headings.map(([id, title, description]) =>
      `<a href="#${id}"><strong>${title}<span aria-hidden="true">↓</span></strong><span>${description}</span></a>`
    ).join('');
    const heading = i => `<h3 id="${headings[i][0]}">${headings[i][1]}</h3>`;

    return `<div class="dist">
      <nav class="dist-index" aria-label="${t('数据分布目录', 'Dataset sections')}">${index}</nav>
      ${heading(0)}
      <p class="dist-key">${t(`共 ${n} 道题，每题可有多个标签。`, `Each of the ${n} tasks can have multiple labels.`)}</p>
      <div class="dist-ranks">${ranks.map(r => r.main).join('')}</div>
      ${remaining ? `<details class="dist-rest">
        <summary>${t(`这三组中其余 ${remaining} 个标签的题数`, `Task counts for the other ${remaining} labels in these groups`)}</summary>
        <div class="dist-ranks">${ranks.map(r => r.rest).join('')}</div>
      </details>` : ''}

      <div class="dist-turns dist-group">
        <div>
          ${heading(1)}
          <p>${t(`在这 ${n} 道题中，原始对话和评测计划都以 11–15 轮最常见。实际评测时，模拟用户可以根据智能体的回复继续追问或提前结束对话。`,
            `Across all ${n} tasks, the most common range is 11–15 user turns in both the developer conversations and the evaluation plans. The simulated user can ask follow-up questions or end the conversation early based on the agent’s replies.`)}</p>
          <a href="#personas">${t('查看模拟用户的特征', 'Explore simulated user profiles')} ↓</a>
        </div>
        <div>
          <h4>${t('按用户发言轮数统计题数', 'Tasks by number of user turns')}</h4>
          ${histogram()}
        </div>
      </div>

      <div class="dist-group dist-foot">
        ${heading(2)}
        <p>${t(`全部 ${env.workspace_os_dist.Linux} 道题都使用 Linux 开发工作区，其中 ${linux} 道题的交付物也在 Linux 上运行或验收。`,
          `All ${env.workspace_os_dist.Linux} tasks use a Linux development workspace. Of these, ${linux} also run or test the deliverable on Linux.`)}</p>
        <div class="dist-pair">
          <article>
            <h4>${t('开发工作区', 'Development workspaces')}</h4>
            <p>${t(`${env.with_release_file_events} 道题共安排 ${env.release_file_total_events} 项文件投递。`,
              `The system schedules ${env.release_file_total_events} file deliveries across ${env.with_release_file_events} tasks.`)}</p>
            <ul role="list" class="dist-strips">
              ${strip(t('对话中安排文件投递', 'Tasks with planned file deliveries'), env.with_release_file_events)}
              ${strip(t('配有额外服务', 'Companion services'), env.with_companion_services)}
              ${strip(t('使用多个工作区', 'Multiple workspaces'), env.multi_workspace)}
            </ul>
          </article>
          <article>
            <h4>${t('软件运行平台', 'Target platforms')}</h4>
            <p>${t(`${n - unspecified - na} 题涉及一个或多个平台，${unspecified} 题未注明，${na} 题不适用。`,
              `${n - unspecified - na} tasks target one or more platforms. The platform is unspecified for ${unspecified} task and not applicable to ${na}.`)}</p>
            <ul role="list" class="dist-strips dist-platforms">${platforms.map(item => strip(name(item), item.count)).join('')}</ul>
          </article>
        </div>
        <aside class="dist-tech">
          <div>
            <h4>${t('常用技术与工具', 'Common technologies and tools')}</h4>
            <p>${t('至少出现在 5 道题中',
              'Used in at least 5 tasks')}</p>
          </div>
          <ul role="list" class="dist-tags">${technologies}</ul>
        </aside>
      </div>
    </div>`;
  };
})();
