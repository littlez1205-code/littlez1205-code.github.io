const $ = selector => document.querySelector(selector);
function node(tag, value, cls) {
  const el = document.createElement(tag);
  if (value) el.textContent = value;
  if (cls) el.className = cls;
  return el;
}
function safeLink(value) {
  const url = new URL(value, location.href);
  if (url.origin !== location.origin && url.protocol !== 'https:') throw Error('不支持的地址');
  return url.href;
}
function card(item) {
  const link = node('a', '', 'card');
  link.href = safeLink(item.url);
  const cover = node('img');
  cover.alt = '';
  cover.src = safeLink(item.image);
  const summary = node('div', '', 'summary');
  const meta = node('div','', 'meta');
  meta.append(node('span',item.category),node('span',item.action + ' ↗'));
  const tags = node('div','', 'tags');
  for (const tag of item.tags) tags.append(node('span', tag));
  summary.append(meta,node('h3',item.title),node('p',item.summary),tags);
  link.append(cover,summary);
  return link;
}
function flow({workflow, title, url}) {
  const panel = node('details');
  const label = node('summary',workflow.title);
  const steps = node('ol');
  workflow.steps.forEach(step => steps.append(node('li',step)));
  const link = node('a',title + ' ↗');
  link.href = safeLink(url);
  panel.append(label, steps, node('p',workflow.detail), link);
  return panel;
}
async function render() {
  const res = await fetch('projects.json', {cache:'no-cache'});
  if (!res.ok) throw Error('读取作品清单失败');
  const items = await res.json();
  const cards = items.map(card);
  const panels = items.filter(item => item.workflow).map(flow);
  const search = $('input');
  search.hidden = items.length < 6;
  function filter() {
    const normalize = s => s.toLowerCase().replace(/[\s&·-]+/g,'');
    const q = normalize(search.value);
    const shown = cards.filter(el => normalize(el.textContent).includes(q));
    $('#total').textContent = String(shown.length).padStart(2,'0');
    $('.grid').replaceChildren(...(shown.length ? shown : [node('p','没有匹配的作品，换个关键词试试。')]));
  }
  search.addEventListener('input',filter);
  filter();
  $('#steps').replaceChildren(...panels);
  $('#flows').hidden = !panels.length;
  $('nav a[href="#flows"]').hidden = !panels.length;
}
render().catch(error => console.warn(error));
