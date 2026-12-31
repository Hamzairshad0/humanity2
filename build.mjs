// Page templates. All text and photos are in content.mjs.  Run: npm run build
// The pages are written into ./site, next to style.css, story.js (the five scenes) and app.js (everything else)
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { site, preview, org, photo, scenes, programs, campaign, initiativeShows, projectSteps, updates, storyRules, values, promises, board, registration, documents, giving, faq, otherWays, ways, afterYouWrite, policies } from './content.mjs';

if (!preview && /example/i.test(org.email + org.address)) throw Error('Replace the placeholder email and address in content.mjs before launch');
const at = (p) => fileURLToPath(new URL(p, import.meta.url));

/* ---------- small pieces ---------- */
const U = (id, w, more = '') => (id.startsWith('/') ? id : `https://images.unsplash.com/photo-${id}?w=${w}&q=74&auto=format${more}`);
const pic = (key) => { if (!photo[key]) throw Error(`Unknown photo: ${key}`); return photo[key]; };
const img = (key, { sizes = '100vw', lazy = true, cls = '', cors = false, alt = pic(key)[1], pos = '' } = {}) => {
  const [id] = pic(key), set = id.startsWith('/') ? '' : ` srcset="${[600, 1000, 1400, 2000].map((w) => `${U(id, w)} ${w}w`).join(', ')}" sizes="${sizes}"`;
  return `<img${cls ? ` class="${cls}"` : ''}${cors ? ' crossorigin' : ''} src="${U(id, 1400)}"${set} alt="${alt}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"${pos ? ` style="--pos:${pos}"` : ''}>`;
};
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const down = icon('M12 5v14M6 13l6 6 6-6'), right = icon('M5 12h14M13 6l6 6-6 6'), left = icon('M19 12H5M11 6l-6 6 6 6'), chevron = icon('M6 9.500l6 6 6-6');
const btn = (href, label, kind = '') => `<a class="btn${kind ? ` ${kind}` : ''}" href="${href}">${label}</a>`;
const more = (href, label) => `<a class="more" href="${href}">${label}${right}</a>`;
const list = (items) => `<ul class="ticks">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;
const program = (id) => programs.find((p) => p.id === id), stat = (p) => scenes.find((s) => s.program === p.id).number;
const number = ([n, what, source, link]) => `<p class="num"><b>${n}</b>${what} <a href="${link}">${source}</a></p>`;

/* ---------- forms. None is connected yet, and each one says so when it is sent (site/app.js) ---------- */
const field = (label, attrs, full) => `<label class="field${full ? ' full' : ''}">${label}<input ${attrs}></label>`;
const pick = (label, name, opts, full) => `<label class="field${full ? ' full' : ''}">${label}<select name="${name}">${opts.map((o) => `<option>${o}</option>`).join('')}</select></label>`;
const area = (label, req = '') => `<label class="field full">${label}<textarea name="message" rows="4"${req && ' required'}></textarea></label>`;
const person = `${field('Name', 'name="name" autocomplete="name" required')}${field('Email', 'type="email" name="email" autocomplete="email" required')}`;
const phone = field('Phone (optional)', 'type="tel" name="phone" autocomplete="tel"'), place = field('City and state', 'name="location"');
const cv = '<label class="field full">CV (optional)<input type="file" name="cv" accept=".pdf,.doc,.docx"><small>PDF or Word, up to 5 MB</small></label>';
const trap = '<div class="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>';
const form = (id, fields, button) => `<form class="fm" data-form="${id}" novalidate>${person}${fields}${trap}<label class="check full"><input type="checkbox" name="consent" required><span>Humanity Accord may use these details to reply to me, as the <a href="/privacy">Privacy Policy</a> describes.</span></label><button class="btn wide full" type="submit">${button}</button><p class="result full" role="status"></p></form>`;
const help = pick('I’d like to help with', 'interest', ['Events', 'Packing and distribution', 'Office and online support', 'Wherever I’m needed']), when = pick('Availability', 'when', ['Weekdays', 'Evenings', 'Weekends', 'Flexible']);
const wayFields = {
  volunteer: `${phone}${place}${help}${when}${cv}${area('Anything we should know?')}`,
  professional: `${phone}${field('Profession', 'name="profession" required')}${pick('Field', 'field', ['Healthcare', 'Education', 'Finance or legal', 'Engineering', 'Media and technology', 'Other'])}${field('License or certification (if any)', 'name="license"')}${cv}${area('How would you like to help?')}`,
  partner: `${field('Organization', 'name="organization" autocomplete="organization" required')}${field('Your role', 'name="role"')}${area('What do you have in mind?', true)}`,
  sponsor: `${field('Organization (optional)', 'name="organization" autocomplete="organization"')}${pick('I’d like to sponsor', 'sponsor', [...programs.map((p) => p.name), 'An event', 'Not sure yet'])}${area('Tell us more')}`,
  fundraise: `${phone}${place}${area('What are you planning?', true)}`,
};

const often = `<fieldset><legend class="quiet">How often</legend><div class="pick"><label><input type="radio" name="freq" value="once" checked><span>One time</span></label><label><input type="radio" name="freq" value="monthly"><span>Monthly</span></label></div></fieldset>`;
const amounts = `<div class="pick four">${giving.amounts.map((a) => `<label><input type="radio" name="amount" value="${a}"${a === giving.start ? ' checked' : ''}><span>$${a}</span></label>`).join('')}</div>`;
const funds = [['general', 'Where it’s needed most', 'We’ll use your gift where it’s needed most.', 'laugh'], ...programs.map((p) => [p.id, p.name, p.short, p.gift])];
const giveForm = (title) => `<form class="gform" data-give novalidate>${title}
${often}<fieldset><legend>Amount</legend>${amounts}<label class="other"><span>Other amount</span><span class="money">$<input name="other" type="text" inputmode="decimal" autocomplete="off" aria-label="Other amount in dollars"></span></label></fieldset>
<label class="field">Where it goes<select name="fund">${funds.map(([id, n, note]) => `<option value="${id}" data-note="${note}">${n}</option>`).join('')}</select><small data-note>${funds[0][2]}</small></label>
<button class="btn wide" type="submit">Give $${giving.start}</button><p class="result" role="status"></p><p class="fine">You’ll finish on Stripe’s secure checkout. Card details are never entered or kept on this site.</p></form>`;
const giveBand = (p) => `<section class="band"><form class="wrap" action="/donate" method="get"><h2>Give to ${p.id === 'education' ? 'education' : p.name.toLowerCase().replace('nutrition & food security', 'food and clean water')}</h2><input type="hidden" name="fund" value="${p.id}"><div class="quick">${often}<fieldset><legend class="quiet">Amount</legend>${amounts}</fieldset><button class="btn dark" type="submit">Continue</button></div></form></section>`;

/* ---------- parts used on several pages ---------- */
const hero = (key, title, text, { pos = '50% 50%', up, acts = '', cls = '' } = {}) => `<section class="hero${cls ? ` ${cls}` : ''}" data-over>${img(key, { lazy: false, alt: '', pos })}<div class="wrap">${up ? `<a class="up" href="${up[0]}">${left}${up[1]}</a>` : ''}<h1>${title}</h1><p class="big">${text}</p>${acts ? `<div class="acts">${acts}</div>` : ''}</div></section>`;
const split = (key, body, { tone = 'cream', pos = '50% 50%', flip = false, tag = 'section', id = '' } = {}) => `<${tag} class="split ${tone}${flip ? ' flip' : ''}"${id ? ` id="${id}"` : ''}><div class="ph">${img(key, { sizes: '(max-width:900px) 100vw, 56vw', pos })}</div><div class="tx">${body}</div></${tag}>`;
const trio = (items) => `<div class="trio">${items.map(([t, d, key, pos]) => `<article><div class="ph">${img(key, { sizes: '(max-width:700px) 100vw, 32vw', pos })}</div><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>`;
const chalk = (full) => `<section class="chalk" id="1000-children">${img('board', { pos: '50% 100%' })}<div class="wrap"><div class="tx"><h2>${campaign.title}</h2><p class="big">${campaign.text}</p>
<ol class="stages" aria-label="Stages of the campaign">${campaign.stages.map((s, i) => `<li${i === campaign.stage ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>${full ? `<dl class="facts">${campaign.facts.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>` : ''}
<div class="acts">${full ? btn('/contact?topic=Initiatives', 'Ask about this campaign') + btn(`/programs/${campaign.program}`, 'About education', 'ghost') : btn('/initiatives', 'See the plan')}</div></div>
<figure><canvas data-marks="${campaign.marks}" role="img" aria-label="1,000 chalk marks on a blackboard, one for each child"></canvas><figcaption>One mark for each child we hope to help.</figcaption></figure></div></section>`;
const helpBand = split('together', `<h2>Five ways to&nbsp;help</h2><ul class="lines">${ways.map((w) => `<li><a href="/get-involved#${w.id}"><strong>${w.name}</strong><span>${w.line}</span>${right}</a></li>`).join('')}</ul>`, { tone: 'deep', pos: '50% 55%' });
const story = (u) => `<article data-kind="${u.kind}"><div class="ph">${img(u.photo, { sizes: '(max-width:700px) 100vw, 32vw', pos: u.pos })}</div><p class="kind">${u.kind}</p><h3><a href="/stories/${u.id}">${u.title}</a></h3><p>${u.text}</p></article>`;
const inOrder = (items) => `<ol class="order">${items.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;
const boardRows = `<dl class="roles">${board.map(([role, does, name, bio, face]) => `<div>${face ? `<img src="${face}" alt="${name}" loading="lazy">` : ''}<dt>${name || role}</dt><dd>${name ? `${role}. ${bio || ''}` : does}</dd></div>`).join('')}</dl>`;

/* ---------- home ---------- */
const layers = {
  rope: `<div class="back">${img('handsUp', { lazy: false })}</div><div class="shade"></div>`,
  bread: `<div class="back">${img('loaf')}</div><div class="front">${img('passBread')}</div>`,
  hold: `<div class="back grey">${img('grip')}</div><div class="back color" aria-hidden="true">${img('grip', { alt: '' })}</div><div class="front"><img class="far" src="${U(pic('nurse')[0], 400, '&blur=60')}" alt="" loading="lazy" decoding="async">${img('nurse', { sizes: '(max-width:900px) 100vw, 60vw', cls: 'near' })}</div>`,
  water: `<div class="back">${img('ground', { cors: true })}</div><div class="front">${img('harvest', { cors: true })}</div>`,
  light: `<div class="back">${img('flame')}</div>`,
};
const scene = (s, i) => { const h = i ? 'h2' : 'h1', next = scenes[i + 1]; return `<section class="scene" id="${s.id}" data-scene="${s.scene}" aria-label="${program(s.program).name}"><div class="stage">
${layers[s.scene]}<canvas aria-hidden="true"></canvas><div class="veil"></div>
<div class="ask"><${h}>${s.ask}</${h}><div class="row"><button class="btn do" type="button">${s.act}</button><p class="note">${s.note}</p></div></div>
<div class="then"><div><h2 tabindex="-1">${s.then}</h2><p>${s.text}</p><div class="acts">${btn(`/donate?fund=${s.program}`, s.give)}<a class="btn ghost" href="/programs/${s.program}" aria-label="Read more about ${program(s.program).name}">Read more</a><a class="btn ghost on" href="#${next?.id ?? 'free'}" aria-label="Next: ${next ? program(next.program).name : 'your hands'}">${down}</a></div></div>
${number(s.number)}</div></div></section>`; };

const home = `${scenes.map(scene).join('\n')}
<section class="free" id="free" data-over>${img('wrists')}<div><h2>Yours are&nbsp;free.</h2><p>Use them for someone whose hands are&nbsp;tied.</p><div class="acts">${btn('/donate', 'Give')}${btn('/get-involved', 'Volunteer', 'ghost')}</div></div></section>

<section class="work cream" id="work"><div class="wrap"><h2>Where your hands can&nbsp;help</h2><div class="fan">${programs.map((p, i) => `<article class="panel${i ? '' : ' on'}">${img(p.face, { sizes: '(max-width:900px) 80vw, 620px', pos: p.facePos })}<div class="cap"><h3><a href="/programs/${p.id}">${p.name}</a></h3><div class="more-in"><p>${p.short}</p><small>${p.focus.map(([t]) => t).join(' · ')}</small><a class="btn" href="/donate?fund=${p.id}" aria-label="Give to ${p.name}">Give to this</a></div></div></article>`).join('')}</div></div></section>

${chalk()}

<section class="give" id="give"><div class="gphoto">${funds.map(([id, , , key], i) => `<div data-pic="${id}"${i ? ' hidden' : ''}>${img(key, { sizes: '(max-width:900px) 100vw, 46vw' })}</div>`).join('')}</div>${giveForm('<h2>Give what you&nbsp;can.</h2>')}</section>

<section class="how" id="how"><div class="wrap"><div class="steps"><h2>What happens after you&nbsp;give</h2><ol>${projectSteps.map(([key, t, d], i) => `<li${i ? '' : ' class="on"'}><button type="button" aria-expanded="${!i}"><span>${t}</span></button><div class="step"><div class="sphoto">${img(key, { sizes: '(max-width:900px) 100vw, 1px' })}</div><p>${d}</p></div></li>`).join('')}</ol></div>
<div class="show" aria-hidden="true">${projectSteps.map(([key], i) => img(key, { alt: '', sizes: '(max-width:900px) 1px, 55vw', cls: i ? '' : 'on' })).join('')}</div></div></section>

<section class="about cream" id="about"><div class="wrap"><div class="pair"><div>${img('five', { sizes: '(max-width:900px) 100vw, 44vw' })}</div><div>${img('women', { sizes: '(max-width:900px) 60vw, 26vw' })}</div></div>
<div class="who"><h2>We’re here for the long&nbsp;term</h2><p class="big">${org.intro}</p><dl class="mv"><div><dt>Our mission</dt><dd>${org.mission}</dd></div><div><dt>Our vision</dt><dd>${org.vision}</dd></div></dl>${btn('/about', 'About us', 'dark')}</div></div></section>

<section class="sec white"><div class="wrap"><div class="top"><h2>Stories and updates</h2><p>Our first reports will go here.</p></div><div class="trio">${updates.slice(0, 3).map(story).join('')}</div><p class="end">${btn('/stories', 'All stories', 'dark')}</p></div></section>

<section class="join" id="join">${img('together', { pos: '50% 60%' })}<div class="wrap"><div class="call"><h2>Bring your&nbsp;hands.</h2><p>Pack boxes, run an event, lend a skill. Tell us how you’d like to help and we’ll reply by&nbsp;email.</p></div>${form('volunteer', help + when, 'Become a volunteer')}</div></section>`;

/* ---------- every page ---------- */
const pages = {
  index: { title: 'Humanity Accord: United by Compassion', desc: 'A Virginia-based nonprofit humanitarian organization working in education, nutrition, healthcare, poverty relief and humanitarian relief.', og: 'handsUp', body: home, story: true },

  about: { title: 'About us', desc: 'Who we are, our mission, vision and values, and the people who lead Humanity Accord.', og: 'feeding', body: `${hero('feeding', 'About Humanity Accord', 'We’re a humanitarian nonprofit based in Virginia, and our work is meant for people in need wherever they live.', { pos: '50% 40%' })}
<section class="sec cream"><div class="wrap story"><div><h2>Our story</h2><p class="big">${org.intro}</p><p>Everything we plan starts with the people it’s for: what they need, what they already have, and what would still be useful after we’ve gone.</p>${btn('/programs', 'See our programs', 'dark')}</div><div class="pair"><div>${img('laugh', { sizes: '(max-width:900px) 100vw, 44vw', pos: '46% 50%' })}</div><div>${img('meeting', { sizes: '(max-width:900px) 60vw, 26vw' })}</div></div></div></section>
<section class="over">${img('walk', { alt: '', pos: '50% 62%' })}<div class="wrap"><div><h2>Our mission</h2><p>${org.mission}</p></div><div><h2>Our vision</h2><p>${org.vision}</p></div></div></section>
<section class="sec white"><div class="wrap"><h2>What we value</h2><div class="trio quad">${values.map(([t, d, key, pos]) => `<article><div class="ph">${img(key, { sizes: '(max-width:700px) 50vw, 24vw', pos })}</div><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></div></section>
<section class="sec green" id="leadership"><div class="wrap two"><div><h2>Board and leadership</h2><p class="big">The board sets our direction, approves budgets and answers for how money is used.</p>${board.some((b) => b[2]) ? '' : '<p>We’ll introduce each member here as they’re appointed.</p>'}</div>${boardRows}</div></section>
${split('clipboard', `<h2>How we’re held to&nbsp;account</h2>${list(promises)}${btn('/transparency', 'See our documents', 'dark')}`, { pos: '60% 50%' })}` },

  programs: { title: 'Our programs', desc: 'Education, nutrition and food security, healthcare, poverty relief and humanitarian relief.', og: 'tap', body: `${hero('tap', 'Our programs', 'Five areas of work, each planned with the people it’s for.', { pos: '50% 38%' })}
${programs.map((p, i) => split(p.wide, `<h2><a href="/programs/${p.id}">${p.name}</a></h2><p class="big">${p.short}</p>${number(stat(p))}<div class="acts">${btn(`/programs/${p.id}`, `Read more<span class="quiet"> about ${p.name}</span>`, i % 2 ? '' : 'dark')}${btn(`/donate?fund=${p.id}`, `Give<span class="quiet"> to ${p.name}</span>`, i % 2 ? 'ghost' : 'line')}</div>`, { tone: ['cream', 'green', 'white', 'deep', 'cream'][i], pos: p.facePos, flip: i % 2 === 1, tag: 'article' })).join('\n')}
${helpBand}` },

  initiatives: { title: 'Our initiatives', desc: 'Campaigns and projects from Humanity Accord, with goals, budgets, progress and reports.', og: 'outdoors', body: `${hero('outdoors', 'Our initiatives', 'Single projects, each with a place, a goal, a budget and an end date.', { pos: '50% 60%' })}
${chalk(true)}
<section class="sec white"><div class="wrap"><div class="top"><h2>What each initiative will&nbsp;show</h2><p>We’ll publish the plan and the budget before asking anyone for money.</p></div><div class="trio quad">${initiativeShows.map(([t, d, key]) => `<article><div class="ph">${img(key, { sizes: '(max-width:700px) 50vw, 24vw' })}</div><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></div></section>
${helpBand}` },

  'get-involved': { title: 'Get involved', desc: 'Volunteer, offer professional skills, partner, sponsor or fundraise with Humanity Accord.', og: 'sorting', body: `${hero('sorting', 'Get involved', 'Give some time, lend a skill, or bring your company or community along.', { pos: '50% 40%' })}
<section class="ways cream" data-ways><div class="wrap"><div class="tabs" role="tablist" aria-label="Ways to get involved">${ways.map((w, i) => `<button type="button" role="tab" id="tab-${w.id}" aria-controls="${w.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${w.name}</button>`).join('')}</div><div class="panes">${ways.map((w) => `<div class="pane" role="tabpanel" id="${w.id}" aria-labelledby="tab-${w.id}"><div class="ph">${img(w.photo, { sizes: '(max-width:900px) 100vw, 62vw' })}<h2>${w.name}</h2></div><p class="big">${w.text}</p>${form(w.id, wayFields[w.id], w.button)}</div>`).join('')}</div></div></section>
<section class="sec green"><div class="wrap"><h2>After you write to&nbsp;us</h2>${inOrder(afterYouWrite)}</div></section>` },

  donate: { title: 'Donate', desc: 'Give once or monthly to Humanity Accord, to the general fund or a program you choose.', og: 'laugh', body: `<section class="give first"><div class="gphoto">${funds.map(([id, , , key], i) => `<div data-pic="${id}"${i ? ' hidden' : ''}>${img(key, { sizes: '(max-width:900px) 100vw, 46vw', lazy: !!i })}</div>`).join('')}</div>${giveForm('<div><h1>Donate</h1><p>You’ll get a receipt by email, and you can stop a monthly gift whenever you like.</p></div>')}</section>
<section class="sec cream"><div class="wrap two"><div><h2>Other ways to&nbsp;give</h2><p><a href="/contact?topic=Donations">Contact us</a> about any of these.</p></div><dl class="rows">${otherWays.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div></section>
<section class="sec white faq"><div class="wrap two"><div><h2>Before you&nbsp;give</h2><p>Read our <a href="/refunds">Donation and Refund Policy</a>.</p></div><div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>` },

  stories: { title: 'Stories and impact', desc: 'Beneficiary stories, field reports, project updates and verified impact from Humanity Accord.', og: 'smile', body: `${hero('smile', 'Stories and&nbsp;impact', 'What happened, who it helped and how we know.', { pos: '50% 34%' })}
<section class="sec white" data-kinds><div class="wrap"><div class="top"><h2>What you’ll find&nbsp;here</h2><p>The first stories will appear once our first projects report back.</p></div><div class="chips" role="group" aria-label="Show">${['All', ...updates.map((u) => u.kind)].map((k, i) => `<button type="button" data-show="${k}" aria-pressed="${!i}">${k}</button>`).join('')}</div><div class="trio kinds">${updates.map(story).join('')}</div><p class="end">Want them by email? <a href="#news">Get our news</a></p></div></section>
${split('care', `<h2>How we tell people’s&nbsp;stories</h2>${list(storyRules)}`, { tone: 'green', pos: '60% 50%' })}
<section class="sec cream"><div class="wrap two"><div><h2>Our results</h2><p class="big">No figures published yet. Each one will link to a report you can read.</p></div><table><thead><tr><th scope="col">Program</th><th scope="col">What we’ll count</th></tr></thead><tbody>${programs.map((p) => `<tr><th scope="row"><a href="/programs/${p.id}">${p.name}</a></th><td>${p.measure}</td></tr>`).join('')}</tbody></table></div></section>` },

  transparency: { title: 'Transparency', desc: 'Registration, governance, policies, reports and financial summaries for Humanity Accord.', og: 'signing', body: `${hero('signing', 'Transparency', 'How we’re registered, who’s responsible, and where the money goes.', { pos: '56% 50%' })}
<section class="sec cream"><div class="wrap two"><div><h2>Registration and&nbsp;status</h2><p class="big">Humanity Accord is a nonprofit organization based in Virginia.</p><p>Incorporation and an EIN do not by themselves make an organization tax-exempt under section 501(c)(3), so we will state our status here only once it is confirmed.</p></div><dl class="rows">${registration.map(([t, d, v]) => `<div><dt>${t}</dt><dd>${v ? `<strong>${v}</strong>` : d}</dd></div>`).join('')}</dl></div></section>
<section class="sec white"><div class="wrap"><div class="top"><h2>Documents</h2><p>You’ll be able to download each one here as soon as it’s approved.</p></div><div class="docs">${documents.map(([h, items]) => `<div><h3>${h}</h3><ul>${items.map(([t, d, f]) => `<li>${f ? `<a href="${f}" download>${t}</a>` : `<strong>${t}</strong>`}<span>${d}</span></li>`).join('')}</ul></div>`).join('')}</div></div></section>
<section class="sec green"><div class="wrap two"><div><h2>Our board</h2><p class="big">The board sets our direction, approves budgets and answers for how money is used.</p>${btn('/about#leadership', 'About the board')}</div>${boardRows}</div></section>` },

  contact: { title: 'Contact us', desc: 'Contact Humanity Accord with a question, a partnership idea or an offer to help.', og: 'pen', body: `${hero('pen', 'Contact us', 'Ask a question, share an idea or tell us how you’d like to help.', { pos: '78% 62%' })}
<section class="sec cream"><div class="wrap two reach"><div><h2>Write to&nbsp;us</h2><dl class="rows"><div><dt>Email</dt><dd><a href="mailto:${org.email}">${org.email}</a></dd></div><div><dt>Mailing address</dt><dd>${org.address}</dd></div></dl><h3>Looking for something else?</h3><ul class="lines">${[['/get-involved#partner', 'Start a partnership', 'For companies, schools and groups'], ['/donate', 'Make a donation', 'Once or every month'], ['/transparency', 'Documents and reports', 'How we’re registered and run']].map(([h, t, d]) => `<li><a href="${h}"><strong>${t}</strong><span>${d}</span>${right}</a></li>`).join('')}</ul></div>
<div class="sheet"><h2>Send a message</h2>${form('contact', `${pick('What is it about?', 'topic', ['General question', 'Donations', 'Initiatives', 'Media', 'Something else'])}${phone}${area('Message', true)}`, 'Send message')}</div></div></section>` },

  404: { title: 'Page not found', desc: 'This page does not exist.', og: 'match', body: hero('match', 'We couldn’t find that&nbsp;page', 'It may have moved.', { pos: '50% 42%', cls: 'lost', acts: btn('/', 'Go to the home page') + btn('/contact', 'Contact us', 'ghost') }) },
};

programs.forEach((p, i) => { const next = programs[(i + 1) % programs.length]; pages[`programs/${p.id}`] = { title: p.name, desc: `${p.short} ${p.lead}`, og: p.hero, body: `${hero(p.hero, p.name, p.lead, { pos: p.heroPos, up: ['/programs', 'Programs'], acts: btn(`/donate?fund=${p.id}`, 'Give to this') })}
<section class="sec cream"><div class="wrap two plan">${number(stat(p))}<div><h2>What we plan to&nbsp;do</h2><p class="big">${p.body[0]}</p><p>${p.body[1]}</p></div></div></section>
<section class="sec white"><div class="wrap"><h2>Where we’ll&nbsp;focus</h2>${trio(p.focus)}<p class="count"><span>What we’ll count</span>${p.measure}</p></div></section>
${giveBand(p)}
<a class="next" href="/programs/${next.id}">${img(next.hero, { alt: '', pos: next.heroPos })}<span class="wrap"><span>Next program</span><strong>${next.name}${right}</strong></span></a>` }; });

updates.forEach((u) => { pages[`stories/${u.id}`] = { title: u.kind, desc: u.body, og: u.hero, body: `${hero(u.hero, u.kind, u.text, { pos: u.heroPos, up: ['/stories', 'Stories'] })}
<section class="sec cream"><div class="wrap story"><div><h2>${u.title}</h2><p class="big">${u.body}</p><h3>What you’ll find here</h3>${list(u.points)}</div><div class="tall">${img(u.second, { sizes: '(max-width:900px) 100vw, 44vw' })}</div></div></section>
<section class="sec green"><div class="wrap two"><h2>Nothing published&nbsp;yet</h2><div><p class="big">${u.first}</p><p>Join our newsletter and we’ll email you when something new is published.</p><div class="acts">${btn('#news', 'Get our news')}${btn(...u.next, 'ghost')}</div></div></div></section>
<section class="sec white"><div class="wrap"><h2>More stories</h2><div class="trio quad">${updates.filter((q) => q !== u).map(story).join('')}</div></div></section>` }; });

for (const [id, p] of Object.entries(policies)) pages[id] = { ...p, og: 'signing', body: `<article class="policy"><div class="wrap"><nav aria-label="Policies">${Object.entries(policies).map(([k, q]) => `<a href="/${k}"${k === id ? ' aria-current="page"' : ''}>${q.title}</a>`).join('')}</nav><div><h1>${p.title}</h1>${p.parts.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}<p>Questions? <a href="/contact">Contact us</a>.</p></div></div></article>` };

/* ---------- the frame round every page ---------- */
const nav = [['/programs', 'Programs', [...programs.map((p) => [`/programs/${p.id}`, p.name]), ['/initiatives', 'Our initiatives']]], ['/about', 'About', [['/about', 'Our story'], ['/about#leadership', 'Board and leadership'], ['/transparency', 'Transparency']]], ['/stories', 'Stories'], ['/get-involved', 'Get involved'], ['/contact', 'Contact']];
const quick = [['/about', 'About us'], ['/programs', 'Our programs'], ['/initiatives', 'Our initiatives'], ['/get-involved', 'Get involved'], ['/stories', 'Stories and impact'], ['/transparency', 'Transparency'], ['/contact', 'Contact']];
const logo = org.logo ? `<img src="${org.logo}" alt="${org.name}">` : `${org.name}<span>${org.tagline}</span>`;
const item = ([h, l, sub], path) => { const on = path === h || path.startsWith(`${h}/`) || sub?.some(([u]) => u === path); return `<div class="item"><a href="${h}"${on ? ` aria-current="${path === h ? 'page' : 'true'}"` : ''}>${l}</a>${sub ? `<button type="button" class="car" aria-expanded="false" aria-label="More under ${l}">${chevron}</button><div class="sub">${sub.map(([u, t]) => `<a href="${u}"${u === path ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div>` : ''}</div>`; };
const newsletter = `<form class="news" id="news" data-form="newsletter" novalidate><h2>Get our news</h2><p>An email now and then. Unsubscribe whenever you like.</p><div class="nrow"><label class="field"><span class="quiet">Email</span><input type="email" name="email" autocomplete="email" placeholder="Your email" required></label><button class="btn" type="submit">Sign up</button></div>${trap}<label class="check"><input type="checkbox" name="consent" required><span>Yes, send me Humanity Accord’s newsletter.</span></label><p class="result" role="status"></p></form>`;
const footer = `<footer><div class="wrap ftop"><div><a class="logo" href="/">${logo}</a><p>${org.mission}</p></div>${newsletter}</div>
<div class="wrap fgrid"><nav aria-label="Quick links"><h2>Quick links</h2>${quick.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav><nav aria-label="Programs"><h2>Programs</h2>${programs.map((p) => `<a href="/programs/${p.id}">${p.name}</a>`).join('')}</nav><nav aria-label="Policies"><h2>Policies</h2>${Object.entries(policies).map(([id, q]) => `<a href="/${id}">${q.title}</a>`).join('')}</nav><div><h2>Contact</h2><a href="mailto:${org.email}">${org.email}</a><p>${org.address}</p>${org.social.map(([t, u]) => `<a href="${u}">${t}</a>`).join('')}</div></div>
<p class="copy">© ${new Date().getFullYear()} ${org.name}</p></footer>`;
const tab = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#0a2e27"/><text x="20" y="27" font-family="Arial,sans-serif" font-weight="900" font-size="18" text-anchor="middle" fill="#f5ad1f">HA</text></svg>')}`;
const orgLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'NGO', name: org.name, slogan: org.tagline, url: site, description: org.mission });
// the first scene needs its two photos at once
const early = [['max-width:900px', 1000], ['min-width:901px', 1500]].map(([m, w]) => `<link rel="preload" as="image" crossorigin media="(${m})" href="https://images.unsplash.com/photo-1556848525-a8bb4217a49a?w=${w}&amp;q=80&amp;auto=format">`).join('') + '<link rel="preload" as="image" crossorigin href="https://images.unsplash.com/photo-1579692583151-7d8ea6fb212c?rect=500,0,900,3024&amp;h=640&amp;q=80&amp;auto=format">';

for (const d of ['programs', 'stories']) mkdirSync(at(`./site/${d}`), { recursive: true });
for (const [slug, p] of Object.entries(pages)) {
  const path = slug === 'index' ? '/' : `/${slug}`, og = U(pic(p.og)[0], 1200, '&h=630&fit=crop'), title = slug === 'index' ? p.title : `${p.title} | ${org.name}`;
  writeFileSync(at(`./site/${slug}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${p.desc}">${preview || slug === '404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site}${path}">`}
<meta property="og:type" content="website"><meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:image" content="${og.startsWith('/') ? site + og : og.replaceAll('&', '&amp;')}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#08130f"><link rel="icon" href="${tab}">
<script>document.documentElement.className='js'</script><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://images.unsplash.com">${p.story ? early : ''}
<link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400..900&display=swap" rel="stylesheet"><link rel="stylesheet" href="/style.css">${p.story ? `<script type="application/ld+json">${orgLd}</script>` : ''}</head><body>
<a class="skip" href="${p.story ? '#free' : '#main'}">${p.story ? 'Skip the story' : 'Skip to content'}</a>
<header${/data-over/.test(p.body) ? '' : ' class="day"'}><a class="logo" href="/" aria-label="${org.name}, home">${logo}</a><nav class="menu" id="menu" aria-label="Main">${nav.map((n) => item(n, path)).join('')}</nav><a class="btn" href="/donate"${path === '/donate' ? ' aria-current="page"' : ''}>Donate</a><button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span class="quiet">Menu</span><i></i></button></header>
<main id="main">
${p.body}
</main>
${footer}
${p.story ? '<script src="/story.js"></script>' : ''}<script src="/app.js"></script></body></html>`);
}
writeFileSync(at('./site/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages).filter((s) => s !== '404').map((s) => `<url><loc>${site}${s === 'index' ? '/' : `/${s}`}</loc></url>`).join('')}</urlset>`);
writeFileSync(at('./site/robots.txt'), `User-agent: *\nAllow: /\n${preview ? '' : `Sitemap: ${site}/sitemap.xml\n`}`);
console.log(`Built ${Object.keys(pages).length} pages`);
