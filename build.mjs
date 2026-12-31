// All text and photos for the story site. Edit here, then run: node build.mjs
// Same rule as the main site: no invented numbers, results, testimonials or tax status.
import { writeFileSync } from 'node:fs';

const U = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=74&auto=format&fit=crop`;
const img = (id, alt, { sizes = '100vw', lazy = true, cls = '' } = {}) => `<img${cls ? ` class="${cls}"` : ''} src="${U(id, 1400)}" srcset="${[600, 1000, 1400, 2000].map((w) => `${U(id, w)} ${w}w`).join(', ')}" sizes="${sizes}" alt="${alt}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
const hand = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13V4.500a1.500 1.500 0 0 1 3 0V12v-2.500a1.500 1.500 0 1 1 3 0V12v-1.500a1.500 1.500 0 0 1 3 0V12v-.500a1.500 1.500 0 0 1 3 0V16a6 6 0 0 1-6 6h-1.800a6 6 0 0 1-5-2.700L3.720 13.570a1.500 1.500 0 0 1 .540-2.020 1.870 1.870 0 0 1 2.270.280z"/></svg>';

// The story. Each scene starts with a problem and changes when the visitor uses a hand on it (site/app.js draws them).
// number: a sourced world figure, never Humanity Accord's own results
const scenes = [
  { id: 'education', scene: 'rope', fund: 'Education', give: 'Give to education',
    ask: 'Poverty ties&nbsp;hands.', act: 'Cut the rope', note: 'Drag across it, or keep scrolling.',
    then: 'Free hands go&nbsp;up.', text: 'Fees, books, distance and hunger keep children out of school. We want to clear the way back in, starting with what families and teachers tell us.',
    number: ['273 million', 'children and young people are out of school', 'United Nations, 2026', 'https://unstats.un.org/sdgs/report/2026/goal-04/'],
    layers: `<div class="back">${img('1627423896085-e3e694d88e40', 'A full classroom of pupils with their hands raised', { lazy: false })}</div><div class="shade"></div>` },
  { id: 'food', scene: 'bread', fund: 'Nutrition & Food Security', give: 'Give to food',
    ask: 'Hunger leaves them&nbsp;empty.', act: 'Break the bread', note: 'Pull it apart.',
    then: 'One loaf, many&nbsp;hands.', text: 'Some families need groceries this week. Others need the means to put food on the table all year. We plan for both.',
    number: ['645 million', 'people went hungry in 2025, by UN estimate', 'FAO and UN partners, 2026', 'https://www.fao.org/newsroom/detail/un-report--global-hunger-levels-ease-for-third-consecutive-year-as-regional-disparities-persist/en'],
    layers: `<div class="back">${img('1783794220870-222688723743', '')}</div><div class="front">${img('1655312192654-8947dd129b8a', 'People passing bread to each other across a table')}</div>` },
  { id: 'health', scene: 'hold', fund: 'Healthcare', give: 'Give to health care',
    ask: 'Illness loosens their&nbsp;grip.', act: 'Hold on', note: 'Press anywhere and don’t let go.',
    then: 'Good care doesn’t let&nbsp;go.', text: 'Check-ups, care for mothers and babies, and clear health information, with local clinics that are still there after we leave.',
    number: ['4.6 billion', 'people can’t get the essential health services they need', 'WHO and World Bank, 2025', 'https://www.who.int/news/item/06-12-2025-most-countries-make-progress-towards-universal-health-coverage-but-major-challenges-remain-who-world-bank-report-finds'],
    layers: `<div class="back grey">${img('1768657889783-842520da1619', 'A small child’s hand holding on to an adult’s hand')}</div><div class="back color" aria-hidden="true">${img('1768657889783-842520da1619', '')}</div><div class="front">${img('1761234852163-23f2ededd04e', 'A nurse sitting with a young girl', { sizes: '(max-width:900px) 100vw, 60vw' })}</div>` },
  { id: 'livelihood', scene: 'water', fund: 'Poverty Relief', give: 'Give to families',
    ask: 'Dry ground gives&nbsp;nothing.', act: 'Bring water', note: 'Move across the ground.',
    then: 'Water first. Then a&nbsp;harvest.', text: 'Help with urgent needs comes first. Then the tools, training and small starts a family needs to earn a living.',
    number: ['811 million', 'people live on less than $3 a day, by World Bank estimate', 'World Bank, 2026', 'https://www.worldbank.org/en/news/press-release/2026/10/26/more-and-better-jobs-key-to-putting-poverty-reduction-back-on-track'],
    layers: `<div class="back">${img('1527640261556-520575081576', 'Dry, cracked ground')}</div><div class="front">${img('1622182474215-e74d12074fcc', 'A smiling woman standing in a field')}</div>` },
  { id: 'relief', scene: 'light', fund: 'Humanitarian Relief', give: 'Give to relief',
    ask: 'Disaster leaves them in the&nbsp;dark.', act: 'Light the way', note: 'Somebody is in here. Move the match.',
    then: 'Nobody should wait in the&nbsp;dark.', text: 'After a flood, an earthquake or a war, people need food, water and shelter within days. Then they need help to rebuild.',
    number: ['234 million', 'people need emergency aid', 'UN figures for 2027, via the IRC', 'https://www.rescue.org/press-release/new-un-figures-show-234-million-need-humanitarian-aid-irc-warns-must-not-become-new'],
    layers: `<div class="back">${img('1662833231337-f7c0659d0ef8', 'A boy’s face lit by a small flame')}</div>` },
];

const programs = [
  ['Education', '1698827623362-f10eadf55a18', 'A teacher at the blackboard with her class', 'Helping children start school, stay in school and keep learning.', ['School access', 'Better classrooms', 'Skills for work'], '40% 50%'],
  ['Nutrition & Food Security', '1694286066815-4e17284d61ab', 'A smiling girl holding a boxed meal', 'Food for families today, and steadier meals in the months ahead.', ['Family food support', 'Meals for children', 'Clean water'], '58% 50%'],
  ['Healthcare', '1735792339621-2846f164b78f', 'A woman smiling at the child beside her', 'Bringing basic care within reach of people who go without it.', ['Basic care', 'Mothers and children', 'Health knowledge'], '66% 50%'],
  ['Poverty Relief', '1746014929708-fcb859fd3185', 'A farmer harvesting greens', 'Practical help that eases hardship and opens a way out of it.', ['Essential support', 'Earning a living', 'Widows and orphans'], '52% 50%'],
  ['Humanitarian Relief', '1722072577530-3c1be7fdceae', 'Two young girls standing beside a tent', 'Food, water and shelter when disaster or conflict strikes.', ['Essentials first', 'Trusted partners', 'Recovery'], '54% 50%'],
];
const steps = [
  ['1779357807569-18d3df9df645', 'Women sitting together at a village gathering', 'We ask first', 'Families, teachers and local leaders tell us what’s needed and what’s already there.'],
  ['1758599668125-e154250f24bd', 'A person filling in a form on a clipboard', 'We plan it and price it', 'Each project gets a place, a goal and a budget, and we publish them before asking for money.'],
  ['1617817546276-80b86dd60151', 'Two men carrying a box of supplies', 'We deliver with local partners', 'Gifts for a named project are tracked and used for that project. Where we can, we buy locally.'],
  ['1791883143730-659fa9d4065b', 'Two pupils reading their textbooks', 'We report back', 'You’ll be able to read what was done, what was spent and what we’d do differently.'],
];
const values = [
  ['Dignity', 'We ask people what they need, and describe them the way they’d describe themselves.'],
  ['Compassion', 'We help because someone needs it. Faith, background and politics don’t come into it.'],
  ['Integrity', 'If we get something wrong, we say so and put it right.'],
  ['Openness', 'Our plans, spending and results are published for anyone to read.'],
];
const faq = [
  ['Is my donation tax-deductible?', 'Not necessarily. We’ll publish our tax status once it is confirmed.'],
  ['Can I choose where my gift goes?', 'Yes. You can support one program, or give to the general fund and let us use it where it’s needed most.'],
  ['How do I stop a monthly gift?', 'You’ll be able to change or cancel it yourself, at any time, through a link in every receipt.'],
  ['Is my card information safe?', 'Payments will be handled by Stripe on its own secure checkout. Card numbers never reach this website.'],
];

const scene = (s, i) => `<section class="scene" id="${s.id}" data-scene="${s.scene}" aria-label="${s.fund}"><div class="stage">
${s.layers}<canvas aria-hidden="true"></canvas><div class="veil"></div>
<div class="ask"><${i ? 'h2' : 'h1'}>${s.ask}</${i ? 'h2' : 'h1'}><div class="row"><button class="btn do" type="button">${s.act}</button><p class="note">${s.note}</p></div></div>
<div class="then"><div><h2 tabindex="-1">${s.then}</h2><p>${s.text}</p><div class="acts"><a class="btn" href="#give" data-fund="${s.fund}">${s.give}</a><a class="btn ghost" href="#${scenes[i + 1]?.id ?? 'free'}">Next${arrow}</a></div></div>
<p class="num"><b>${s.number[0]}</b>${s.number[1]} <a href="${s.number[3]}">${s.number[2]}</a></p></div>
<span class="hint" aria-hidden="true">${hand}</span></div></section>`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Humanity Accord: your hands are free</title><meta name="description" content="Poverty ties hands. Yours are free. Cut the rope, break the bread and see what your help can change.">
<meta name="theme-color" content="#08130f"><script>document.documentElement.className='js'</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://images.unsplash.com">
${[['max-width:900px', 1000], ['min-width:901px', 1500]].map(([m, w]) => `<link rel="preload" as="image" crossorigin media="(${m})" href="https://images.unsplash.com/photo-1556848525-a8bb4217a49a?w=${w}&amp;q=80&amp;auto=format&amp;fit=crop">`).join('')}
<link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400..900&display=swap" rel="stylesheet"><link rel="stylesheet" href="/style.css"></head><body>
<a class="skip" href="#give">Skip the story and give</a>
<header><a class="logo" href="#education">Humanity Accord<span>United by Compassion</span></a>
<nav class="menu" aria-label="Main"><a href="#work">What we do</a><a href="#about">About</a><a href="#join">Volunteer</a></nav><a class="btn" href="#give">Donate</a></header>
<main>
${scenes.map(scene).join('\n')}
<section class="free" id="free">${img('1655720359248-eeace8c709c5', 'Four people holding each other’s wrists in a square')}<div><h2>Yours are&nbsp;free.</h2><p>Use them for someone whose hands are&nbsp;tied.</p><div class="acts"><a class="btn" href="#give">Give</a><a class="btn ghost" href="#join">Volunteer</a></div></div></section>

<section class="work" id="work"><div class="wrap"><h2>Where your hands can&nbsp;help</h2><div class="fan">${programs.map(([n, p, a, t, f, pos], i) => `<a class="panel${i ? '' : ' on'}" href="#give" data-fund="${n}" style="--pos:${pos}">${img(p, a, { sizes: '(max-width:900px) 80vw, 620px' })}<span class="cap"><strong>${n}</strong><span class="more"><span>${t}</span><small>${f.join(' · ')}</small><em>Give to this</em></span></span></a>`).join('')}</div></div></section>

<section class="give" id="give"><div class="gphoto">${img('1509099863731-ef4bff19e808', 'A girl laughing with her neighbors', { sizes: '(max-width:900px) 100vw, 46vw' })}</div>
<form class="gform" novalidate><h2>Give what you&nbsp;can.</h2>
<fieldset><legend class="quiet">How often</legend><div class="pick"><label><input type="radio" name="freq" value="once" checked><span>One time</span></label><label><input type="radio" name="freq" value="month"><span>Monthly</span></label></div></fieldset>
<fieldset><legend>Amount</legend><div class="pick four">${[25, 50, 100, 250].map((a) => `<label><input type="radio" name="amount" value="${a}"${a === 50 ? ' checked' : ''}><span>$${a}</span></label>`).join('')}</div>
<label class="other"><span>Other amount</span><span class="money">$<input name="other" type="number" min="1" step="1" inputmode="numeric" aria-label="Other amount in dollars"></span></label></fieldset>
<label class="field">Where it goes<select name="fund"><option>Where it’s needed most</option>${scenes.map((s) => `<option>${s.fund}</option>`).join('')}</select></label>
<button class="btn wide" type="submit">Give $50</button><p class="result" role="status"></p></form></section>

<section class="how" id="how"><div class="wrap"><div class="steps"><h2>What happens after you&nbsp;give</h2><ol>${steps.map(([p, a, t, d], i) => `<li${i ? '' : ' class="on"'}><button type="button" aria-expanded="${!i}"><span>${t}</span></button><div class="step"><div class="sphoto">${img(p, a, { sizes: '(max-width:900px) 100vw, 1px' })}</div><p>${d}</p></div></li>`).join('')}</ol></div>
<div class="show" aria-hidden="true">${steps.map(([p], i) => img(p, '', { sizes: '(max-width:900px) 1px, 55vw', cls: i ? '' : 'on' })).join('')}</div></div></section>

<section class="about" id="about"><div class="wrap"><div class="pair"><div>${img('1488521787991-ed7bbaae773c', 'Five laughing children making peace signs', { sizes: '(max-width:900px) 100vw, 44vw' })}</div><div>${img('1742437200899-fe7586b9942e', 'Three women in bright saris talking together', { sizes: '(max-width:900px) 60vw, 26vw' })}</div></div>
<div class="who"><h2>Humanity Accord is a nonprofit based in&nbsp;Virginia.</h2><p class="big">We work alongside communities to widen access to education, food and health care, ease poverty, and bring relief when crisis strikes.</p><dl>${values.map(([v, t]) => `<div><dt>${v}</dt><dd>${t}</dd></div>`).join('')}</dl></div></div></section>

<section class="faq"><div class="wrap"><h2>Before you&nbsp;give</h2><div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>

<section class="join" id="join">${img('1630068846062-3ffe78aa5049', 'Many people’s hands meeting in the middle')}<div class="wrap"><div class="call"><h2>Bring your&nbsp;hands.</h2><p>Pack boxes, run an event, lend a skill. Tell us how you’d like to help and we’ll reply by&nbsp;email.</p></div>
<form novalidate><label class="field">Name<input name="name" autocomplete="name" required></label><label class="field">Email<input name="email" type="email" autocomplete="email" required></label>
<label class="field">I’d like to help with<select name="way"><option>Events</option><option>Packing and delivery</option><option>Professional skills</option><option>Fundraising</option></select></label>
<button class="btn wide" type="submit">Become a volunteer</button><p class="result" role="status"></p></form></div></section>
</main>
<footer><div class="wrap"><a class="logo" href="#education">Humanity Accord<span>United by Compassion</span></a><nav aria-label="Footer"><a href="#work">What we do</a><a href="#how">How we work</a><a href="#about">About</a><a href="#join">Volunteer</a><a href="#give">Donate</a></nav><p>info@example.com<br>123 Example Street, Richmond, VA 00000</p></div><p class="copy">© 2026 Humanity Accord</p></footer>
<script src="/app.js"></script></body></html>`;
writeFileSync(new URL('./site/index.html', import.meta.url), html);
console.log('Built the story page');
