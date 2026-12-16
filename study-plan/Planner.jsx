"use client";

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, GraduationCap, BookOpen, Wallet, Files, CalendarDays, ShieldQuestion, Settings2, Plus, X, Check, Menu, Clock3, Pencil, Flag, Target, CloudCheck, MapPin, Trash2, ChevronDown, ListChecks, ChartNoAxesColumn, School, NotebookPen, Sun } from 'lucide-react';
const nav = ['规划总览', '院校对比', '学习与考试', '预算管理', '申请材料', '申请时间线', '风险与问题', '规划设置'],
  icons = [LayoutDashboard, GraduationCap, BookOpen, Wallet, Files, CalendarDays, ShieldQuestion, Settings2];
const phase = ['前期准备', '语校阶段', '本科申请', '入学准备'],
  subjects = ['留考日语', '留考数学', '留考理科', '日语能力考', '托福', '雅思', '托业'],
  levels = ['N5', 'N4', 'N3', 'N2', 'N1'],
  cats = ['语校学费', '大学学费', '住宿', '餐饮', '交通', '考试与申请', '其他'];
const labels = {
  school: '院校',
  log: '学习记录',
  exam: '考试成绩',
  plan: '学习计划',
  cost: '费用',
  doc: '申请材料',
  task: '时间线任务',
  risk: '风险与问题',
  setting: '规划设置'
};
const fields = {
  setting: {
    major: '意向专业',
    area: '意向地区',
    base: '通勤起点',
    limit: '单程偏好（分钟）#',
    months: '语校时长（月）#',
    start: '预计语校入学月@',
    budget: '总预算（人民币）#',
    scope: '预算覆盖范围',
    hours: '每周学习目标（小时，可调整）#',
    ...Object.fromEntries(subjects.map(s => [s, s === '日语能力考' ? ['个人目标等级', '未设定', ...levels] : s + '目标分#']))
  },
  school: {
    name: '院校名称',
    region: '地区',
    course: '专业方向',
    type: ['类型', '本科', '语校'],
    status: ['意向', '考察中', '冲刺', '主申', '备选', '已申请', '已录取'],
    route: '居住方案与交通路线',
    time: '单程（分钟）#',
    rent: '每月生活费（元）#',
    fee: '首年学费（元）#',
    jp: '留考日语要求分#',
    math: '留考数学要求分#',
    science: '留考理科要求分#',
    level: ['日语能力考要求', '待确认', ...levels, '无需提交'],
    eng: ['英语考试', '待确认', '托福', '雅思', '托业', '无需提交'],
    score: '英语要求分#',
    date: '申请截止日!',
    link: '校方资料链接',
    note: '入学要求、考试科目与核实年度*'
  },
  exam: {
    subject: ['考试科目', ...subjects],
    score: '成绩（能力考填通过等级，如 N3）',
    date: '考试日期!',
    note: '成绩类型、科目范围与复盘*'
  },
  log: {
    subject: ['学习科目', ...subjects, '其他'],
    minutes: '学习时长（分钟）#',
    date: '学习日期!',
    note: '学习内容与复盘*'
  },
  plan: {
    name: '学习内容',
    date: '计划日期!',
    minutes: '预计分钟#',
    note: '复盘与调整*'
  },
  cost: {
    name: '费用名称',
    cat: ['费用类别', ...cats],
    kind: ['记录类型', '实际支出', '预计支出'],
    amount: '人民币金额（元）#',
    date: '日期!',
    note: '备注*'
  },
  doc: {
    name: '材料名称',
    date: '截止日期!',
    note: '适用学校、份数与翻译要求*'
  },
  task: {
    name: '任务名称',
    stage: ['申请阶段', ...phase],
    date: '计划日期!',
    note: '具体安排*'
  },
  risk: {
    name: '待确认事项',
    kind: ['类型', '待确认问题', '风险'],
    date: '跟进日期!',
    note: '备选方案与核实记录*'
  }
};
const initial = {
  setting: {
    major: "待填写",
    area: "日本全国",
    budget: 0,
    hours: 0,
    scope: "待确认"
  },
  school: [],
  task: ['确认意向院校与专业方向', '制定留考与日语学习计划', '核算语校及生活预算', '确认语校入学安排', '核对本科招生简章并提交申请', '准备入学手续和住宿'].map((name, i) => ({
    name,
    stage: phase[Math.max(0, i - 2)]
  })),
  doc: ['高中成绩单', '毕业或预毕业证明', '护照', '经费支付证明'].map(name => ({
    name
  })),
  exam: [],
  log: [],
  cost: [],
  plan: [],
  risk: [{
    name: '预算需要覆盖到哪个阶段？',
    kind: '待确认问题',
    note: '分别核算语校阶段和本科阶段，再比较不同城市的住宿成本。'
  }, {
    name: '冬季通勤可能超过预计时间',
    kind: '风险',
    note: '按实际出发地查询冬季班次，同时比较校内宿舍和校外租房。'
  }]
};
const sum = (a, k) => a.reduce((n, x) => n + Number(x[k] || 0), 0),
  money = n => Number(n.toFixed(2)).toLocaleString('zh-CN'),
  pct = (a, b) => b ? Math.round(a / b * 100) : 0,
  sort = (a, b) => (a.date || '9999').localeCompare(b.date || '9999'),
  dateOf = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
function Bar({
  n
}) {
  return <div className="bar"><div style={{
      width: Math.min(100, n) + '%'
    }} /></div>;
}
export default function Page() {
  const [d, set] = useState(initial),
    [rev, R] = useState(-1),
    [p, P] = useState(0),
    [menu, M] = useState(false),
    [edit, E] = useState(null),
    [busy, B] = useState(false),
    [error, err] = useState(''),
    [filter, F] = useState(''),
    [tab, T] = useState('plan'),
    [quick, Q] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem('hare-study-v1');
      if (raw) set(JSON.parse(raw));
      R(0);
    } catch {
      err("无法读取本机数据");
    }
  }, []);
  function save(data) {
    try {
      localStorage.setItem('hare-study-v1', JSON.stringify(data));
      set(data);
      E(null);
    } catch {
      err("本机存储空间不足");
    }
  }
  const go = i => {
    M(false);
    Q(false);
    F('');
    if (i === 7) open('setting');else {
      P(i);
      window.scrollTo(0, 0);
    }
  };
  const now = new Date(Date.now() + (540 + new Date().getTimezoneOffset()) * 60000),
    today = dateOf(now),
    mon = new Date(now);
  mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
  const open = (k, x) => {
    if (rev < 0 || busy) return;
    Q(false);
    err('');
    E({
      k,
      i: x ? d[k].indexOf(x) : -1,
      x: x || (k === 'setting' ? d.setting : ['log', 'exam', 'cost', 'plan'].includes(k) ? {
        date: today
      } : {})
    });
  };
  function change(k, i, x) {
    let a = [...d[k]];
    if (!x) a.splice(i, 1);else if (i < 0) a.push(x);else a[i] = x;
    save({
      ...d,
      [k]: a
    });
  }
  const s = d.setting,
    spent = sum(d.cost.filter(x => x.kind === '实际支出'), 'amount'),
    future = sum(d.cost.filter(x => x.kind === '预计支出'), 'amount'),
    left = s.budget - spent,
    week = sum(d.log.filter(x => x.date >= dateOf(mon) && x.date <= today), 'minutes') / 60,
    done = a => a.filter(x => x.done).length,
    prog = a => pct(done(a), a.length),
    current = phase.find(y => d.task.some(t => t.stage === y && !t.done)) || '阶段已完成';
  const all = ['task', 'plan', 'doc', 'risk', 'school'].flatMap(k => d[k].filter(x => !x.done && (k !== 'school' || x.date && !['已申请', '已录取'].includes(x.status))).map(x => ({
    x,
    k,
    date: x.date
  }))).sort(sort);
  const latest = y => [...d.exam].filter(x => x.subject === y).sort(sort).pop()?.score;
  function gap(y, t) {
    let v = latest(y);
    if (!t || ['未设定', '待确认', '无需提交'].includes(t)) return t === '无需提交' ? t : '待确认';
    if (v == null) return '待录入成绩';
    let diff = y === subjects[3] ? levels.indexOf(t) - levels.indexOf(v) : t - v;
    return diff > 0 ? '差 ' + Number(diff.toFixed(2)) + (y === subjects[3] ? ' 级' : ' 分') : '已达目标';
  }
  function add(k) {
    return <button className="primary" onClick={() => open(k)}><Plus />新增{labels[k]}</button>;
  }
  function row(k, x, i) {
    let check = ['plan', 'task', 'risk', 'doc'].includes(k);
    return <div className="row" key={i}>{check && <button className={'box ' + (x.done ? 'checked' : '')} disabled={busy} aria-label="切换完成状态" onClick={() => change(k, d[k].indexOf(x), {
        ...x,
        done: !x.done
      })}>{x.done && <Check />}</button>}
<button className={'grow ' + (x.done ? 'strike' : '')} onClick={() => open(k, x)}>{k === 'school' ? x.name + ' 申请截止' : x.name || x.subject}{x.minutes && ' · ' + x.minutes + ' 分钟'}{x.score && ' · ' + x.score}{k === 'cost' && ' · ¥' + money(+x.amount)}{p !== 0 && x.note && <small>{x.note}</small>}</button>
<span className={'tag t' + k}>{x.stage || x.cat && x.kind + ' · ' + x.cat || x.kind || labels[k]}</span><small className={!x.done && x.date && x.date < today ? 'red' : ''}>{x.date || '待安排'}</small>{p !== 0 && <button onClick={() => open(k, x)} aria-label="编辑"><Pencil /></button>}</div>;
  }
  function section(k, a = d[k]) {
    return <article><header><h2>{labels[k]}</h2>{add(k)}</header>{a.length ? a.map((x, i) => row(k, x, i)) : <p>暂无{labels[k]}，可在这里添加。</p>}</article>;
  }
  function metric(I, title, v, sub, c, i, n) {
    return <button className="metric" style={{
      '--tone': c
    }} onClick={() => go(i)}><div><i><I /></i>{title}</div><strong>{v}</strong><small>{sub}</small>{n != null && <Bar n={n} />}</button>;
  }
  function tests() {
    return <article><header><h2>备考进度</h2><button onClick={() => open('setting')}>设置目标</button></header>{subjects.filter((y, i) => [0, 3, 4].includes(i) || s[y] || latest(y)).map((y, i) => {
        let t = s[y],
          v = latest(y),
          jl = y === subjects[3];
        return <div className="test" key={y} style={{
          '--tone': ['#10968b', '#5486dc', '#ed9851'][i % 3]
        }}><div><b>{y === subjects[0] ? '日本留考 · 日语' : y === subjects[3] ? '日语能力考' : '英语 · ' + y}</b><small>{v || '未录入'} / {t || '未设目标'}</small></div><Bar n={jl ? pct(levels.indexOf(v) + 1, levels.indexOf(t) + 1) : pct(+v || 0, +t)} />{t && t !== '未设定' && <small>{gap(y, t)}</small>}</div>;
      })}</article>;
  }
  function schools() {
    let a = d.school.filter(x => [x.name, x.region, x.course, x.type].join(' ').includes(filter)).sort((a, b) => (a.time ? +a.time : 1e6) - (b.time ? +b.time : 1e6));
    return <article><header><h2>院校对比表</h2>{add('school')}</header><input placeholder="搜索地区、院校或专业" value={filter} onChange={e => F(e.target.value)} /><p>从{s.base || '待定起点'}出发，单程约 {s.limit || '待定'} 分钟仅作参考。候选院校与要求请按当年简章核实。</p><div className="scroll"><table><thead><tr>{['院校与意向', '地区与专业', '住宿与通勤', '费用估算', '要求与差距', '截止日期', '操作'].map(y => <th key={y}>{y}</th>)}</tr></thead><tbody>{a.map((x, i) => <tr key={i}><td><button onClick={() => open('school', x)}>{x.name}</button><small>{x.type} · {x.status}</small>{/^https?:\/\//.test(x.link) && <a href={x.link} target="_blank" rel="noreferrer">校方资料</a>}</td><td>{x.region || '待确认'}<small>{x.course}</small></td><td>{x.route || '待确认'}<small>{x.time ? x.time + ' 分钟' + (s.limit && +x.time > +s.limit ? ' · 超出偏好' : '') : '时间待确认'}</small></td><td>首年学费 {x.fee ? '¥' + x.fee : '待确认'}<small>生活费 {x.rent ? '¥' + x.rent + '/月' : '待确认'}</small>{x.fee && x.rent && <small>首年合计 ¥{money(+x.fee + x.rent * 12)}</small>}</td><td>{x.note || '要求待确认'}{['jp', 'math', 'science', 'level', 'score'].map((key, j) => {
                  let y = j === 4 ? x.eng : subjects[j];
                  return x[key] && x[key] !== '待确认' && <small key={j}>{y} {x[key]} · {gap(y, x[key])}</small>;
                })}{x.eng === '无需提交' && <small>英语无需提交</small>}</td><td>{x.date || '待确认'}</td><td><button onClick={() => open('school', x)}>编辑</button></td></tr>)}</tbody></table></div>{!a.length && <p>没有匹配的学校</p>}</article>;
  }
  function modal() {
    let {
      k,
      x,
      i
    } = edit;
    return <div className="shade" onMouseDown={e => {
      if (e.target === e.currentTarget && !busy) E(null);
    }}><form onSubmit={e => {
        e.preventDefault();
        let v = Object.fromEntries(new FormData(e.currentTarget));
        if (k === 'exam') {
          if (v.subject === subjects[3]) v.score = v.score.toUpperCase();
          if (v.subject === subjects[3] ? !levels.includes(v.score) : !/^\d+(\.\d+)?$/.test(v.score)) return err('请填写数字分数，或通过等级 N5 至 N1');
        }
        if (k === 'school' && v.score && !subjects.includes(v.eng)) return err('请指定英语考试类型');
        if (k === 'setting') save({
          ...d,
          setting: v
        });else change(k, i, {
          ...x,
          ...v
        });
      }}>
<header><h2>{k === 'setting' ? '' : i < 0 ? '新增' : '编辑'}{labels[k]}</h2><button type="button" aria-label="关闭" onClick={() => E(null)}><X /></button></header>
<div className="fields">{Object.entries(fields[k]).map(([key, f]) => {
            let ar = Array.isArray(f),
              type = ar ? '' : {
                '#': 'number',
                '!': 'date',
                '@': 'month',
                '*': 'area'
              }[f.slice(-1)] || 'text',
              required = ['name', 'amount', 'minutes', 'budget', 'major'].includes(key) || k === 'exam' && key === 'score' || ['exam', 'log', 'cost', 'plan'].includes(k) && key === 'date';
            let props = {
              name: key,
              defaultValue: x[key] ?? '',
              required
            };
            return <label key={key} className={type === 'area' ? 'wide' : ''}>{ar ? f[0] : f.replace(/[#!@*]$/, '')}{required ? ' *' : ''}{ar ? <div className="select"><select {...props}>{f.slice(1).map(z => <option key={z}>{z}</option>)}</select><ChevronDown /></div> : type === 'area' ? <textarea {...props} /> : <input {...props} type={key === 'link' ? 'url' : type} min={type === 'number' ? required ? 0.01 : 0 : undefined} step={type === 'number' ? '0.01' : undefined} max={key === 'date' && ['log', 'exam'].includes(k) ? today : undefined} pattern={type === 'text' && required ? '.*\\S.*' : undefined} />}</label>;
          })}</div>
{error && <p className="red">{error}</p>}<footer>{i >= 0 && <button type="button" className="red" disabled={busy} onClick={() => confirm('确定删除这条记录吗？') && change(k, i, null)}><Trash2 />删除</button>}<button type="button" onClick={() => E(null)}>取消</button><button disabled={busy || rev < 0} className="primary">{busy ? '保存中' : '保存'}</button></footer></form></div>;
  }
  let tasks = [...d.task].sort(sort),
    events = [...tasks.map(x => ({
      k: "task",
      x,
      date: x.date
    })), ...["doc", "school"].flatMap(k => d[k].filter(x => x.date).map(x => ({
      k,
      x,
      date: x.date
    })))].sort(sort),
    months = [...new Set(events.map(x => x.date?.slice(0, 7) || '待安排'))],
    start = s.start && new Date(s.start + '-01T12:00');
  if (start) start.setMonth(start.getMonth() + Number(s.months));
  return <><aside className={menu ? 'show' : ''}><div className="logo"><img src="./favicon.svg" />晴途</div><small>日本本科留学规划</small><nav>{nav.map((v, i) => {
          let I = icons[i];
          return <button key={v} className={i === p ? 'active' : ''} onClick={() => go(i)}><I />{v}</button>;
        })}</nav><div className="cloud"><CloudCheck />{rev < 0 ? '正在读取' : busy ? '正在保存' : '保存在本机'}</div></aside>
{menu && <div className="mask" onClick={() => M(false)} />}
<main><header className="top"><button className="mobile" onClick={() => M(true)} aria-label="菜单"><Menu /></button><h1>{nav[p] || '下一步行动'}</h1><span className="date"><CalendarDays />{now.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'short'
          })}</span><button className="primary" disabled={rev < 0} onClick={() => Q(!quick)}><Plus />快速记录</button>{quick && <div className="quick">{['log', 'exam', 'cost', 'task', 'school', 'doc', 'risk', 'plan'].map(k => <button key={k} onClick={() => open(k)}>{labels[k]}</button>)}</div>}</header>
{error && !edit && <p className="red">{error}</p>}
{p === 0 && <><section className="hero"><span><Flag />{current}</span><h2>我的日本留学计划</h2><div>{s.major}</div><div className="meta"><MapPin />{s.area || '地区待定'}<em />语校 {s.months || '待定'} 个月<em />本科申请</div></section>
<div className="metrics">{metric(Target, '阶段总进度', prog(tasks) + '%', done(tasks) + ' / ' + tasks.length + ' 项任务完成', '#098e80', 5, prog(tasks))}{metric(GraduationCap, '目标院校', d.school.length + ' 所', d.school.filter(x => x.type === '本科').length + ' 所本科 · ' + d.school.filter(x => x.type === '语校').length + ' 所语校', '#487fde', 1)}{metric(Clock3, '本周学习', +week.toFixed(2) + ' 小时', '每周目标 ' + (s.hours || '待定') + ' 小时', '#9063d7', 2, pct(week, s.hours))}{metric(Wallet, '剩余预算', '¥' + money(left), '总预算 ¥' + money(+s.budget), '#e88639', 3, pct(spent, s.budget))}</div>
<div className="grid"><article><header><h2>下一步行动</h2><button onClick={() => open('task')}><Plus />添加任务</button></header>{all.slice(0, 5).map(({
              k,
              x
            }, i) => row(k, x, i))}{!all.length && <p>已完成全部行动</p>}{all.length > 5 && <button className="more" onClick={() => P(8)}>查看全部 {all.length} 项</button>}</article>{tests()}</div>{schools()}</>}
{p === 8 && <article><header><h2>全部待办</h2><button onClick={() => go(0)}>回到总览</button></header>{all.map(({
          k,
          x
        }, i) => row(k, x, i))}</article>}
{p === 1 && schools()}
{p === 2 && <><div className="grid">{tests()}<article><h2>本周学习 · {+week.toFixed(2)} 小时</h2><p>距离每周目标还需 {Math.max(0, (s.hours || 0) - week).toFixed(2)} 小时</p>{[...new Set(d.log.map(x => x.subject))].map(y => <p key={y}>{y} · 累计 {sum(d.log.filter(x => x.subject === y), 'minutes')} 分钟</p>)}<button onClick={() => open('log')}><NotebookPen />记录学习与复盘</button></article></div><div className="tabs">{['plan', 'log', 'exam'].map(k => <button key={k} className={tab === k ? 'active' : ''} onClick={() => T(k)}>{labels[k]}</button>)}</div>{section(tab, [...d[tab]].sort((a, b) => tab === 'plan' ? sort(a, b) : sort(b, a)))}</>}
{p === 3 && <><article><header><h2>剩余 ¥{money(left)}</h2><button onClick={() => open('setting')}>调整预算</button></header><p>预算 ¥{money(+s.budget)} · {s.scope}　已支出 ¥{money(spent)}　另有预计支出 ¥{money(future)}</p><Bar n={pct(spent, s.budget)} /><p className={future > left ? 'red' : ''}>{future > left ? '预计缺口' : '计入预计费用后剩余'} ¥{money(Math.abs(left - future))}</p><h2>分类统计</h2>{cats.map(c => {
            let a = d.cost.filter(x => x.cat === c),
              v = sum(a.filter(x => x.kind === '实际支出'), 'amount');
            return <div className="test" key={c}><div>{c}<small>实际 ¥{money(v)} · 预计 ¥{money(sum(a, 'amount') - v)}</small></div><Bar n={pct(v, spent)} /></div>;
          })}</article>{section('cost', [...d.cost].sort((a, b) => sort(b, a)))}</>}
{p === 4 && <><article><h2>已备齐 {done(d.doc)} / {d.doc.length} 项</h2><p>清单仅供规划，请按申请学校的要求调整。</p><Bar n={prog(d.doc)} /></article>{section('doc')}</>}
{p === 5 && <><article><header><h2>阶段进度</h2>{add('task')}</header><p>{s.start ? '预计语校入学 ' + s.start + (s.months ? ' · 推算结束 ' + dateOf(start).slice(0, 7) : ' · 时长待定') : '语校入学月待定'}　<button onClick={() => open('setting')}>修改规划</button></p>{phase.map(y => {
            let a = tasks.filter(x => x.stage === y);
            return <div className="test" key={y}><div>{y}<small>{done(a)} / {a.length} 项</small></div><Bar n={prog(a)} /></div>;
          })}</article>{months.map(m => <article key={m}><h2>{m.replace('-', ' 年 ')}{m === '待安排' ? '' : ' 月'}</h2>{events.filter(x => (x.date?.slice(0, 7) || '待安排') === m).map(({
            k,
            x
          }, i) => row(k, x, i))}</article>)}</>}
{p === 6 && <><article><h2>风险与备选方案</h2><p>{future > left ? '费用预计超出预算 ¥' + money(future - left) + '，请调整住宿或学校方案。' : '已登记的费用在预算内，未录入的费用尚未计入。'}</p><p>{d.school.filter(x => !x.date || !x.note).length} 所院校需要补充申请日期或入学要求，{all.filter(x => x.date && x.date < today).length} 项行动已逾期。</p></article>{section('risk')}</>}
</main>{edit && modal()}</>;
}