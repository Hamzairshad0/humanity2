// All text and photos for the site. Edit here, then run: npm run build
// Rule from the client's brief: no invented numbers, testimonials, projects or tax status.

export const site = 'https://humanityaccord.org';
export const preview = true; // keeps search engines out. Forms and donations stay switched off until they are connected

export const org = {
  name: 'Humanity Accord', tagline: 'United by Compassion',
  logo: '', // path of the approved logo, e.g. '/img/logo.svg'. While empty, the name is set in plain text
  email: 'info@example.com', address: '123 Example Street, Richmond, VA 00000', // PLACEHOLDERS: replace with the real ones before launch
  social: [], // social: [['Facebook', 'https://…']]
  mission: 'We work alongside communities to widen access to education, food and health care, ease poverty, and bring relief when crisis strikes.',
  vision: 'A world where every person can live in safety, health and dignity, wherever they were born.',
  intro: 'Humanity Accord is a nonprofit humanitarian organization based in Virginia. Our programs run from schooling to emergency relief, and we plan to stay with each community long enough to see things change.',
};

// Temporary Unsplash photos: [id, what it shows]. To use a real one, put it in site/img/ and write its path instead of the id, e.g. '/img/school.jpg'
export const photo = {
  // the five scenes on the home page
  handsUp: ['1627423896085-e3e694d88e40', 'A full classroom of pupils with their hands raised'], loaf: ['1652284301758-8e1aecdd45fd', 'Two hands holding a freshly baked loaf'], passBread: ['1655312192654-8947dd129b8a', 'People passing bread to each other across a table'],
  grip: ['1768657889783-842520da1619', 'A small child’s hand holding on to an adult’s hand'], nurse: ['1761234852163-23f2ededd04e', 'A nurse sitting with a young girl'], ground: ['1527640261556-520575081576', 'Dry, cracked ground'], harvest: ['1622182474215-e74d12074fcc', 'A smiling woman standing in a field'], flame: ['1662833231337-f7c0659d0ef8', 'A boy’s face lit by a small flame'],
  // hands
  wrists: ['1655720359248-eeace8c709c5', 'Four people holding each other’s wrists in a square'], together: ['1630068846062-3ffe78aa5049', 'Many people’s hands meeting in the middle'], tap: ['1789587869301-5f25800fd661', 'Hands reaching for water at a tap'], planting: ['1651838677683-f642527059c6', 'Two hands planting a young tree in dry soil'], drawing: ['1740986188924-848b381977e6', 'A child’s hands drawing a picture'], palm: ['1780461159717-04ebb5eb3293', 'A nurse holding a patient’s open hand'], washing: ['1593621409202-eef49a36f174', 'A person washing their hands at an outdoor tap'],
  sewing: ['1612353312154-a7aae0a0a998', 'A woman working at a sewing machine'], signing: ['1603796846097-bee99e4a601f', 'Two people signing papers at a table'], pen: ['1649954049118-1c213fcdeadc', 'A hand writing on an envelope with a fountain pen'], match: ['1655754300005-1a54325e133d', 'A hand holding a lit match in the dark'], feeding: ['1694286068362-5dcea7ed282a', 'A man feeding a small child'],
  // school
  window: ['1521493959102-bdd6677fdd81', 'Children leaning out of a school window'], reading: ['1632215861513-130b66fe97f4', 'A teacher reading to a full classroom'], lesson: ['1744809482817-9a9d4fc280af', 'A teacher speaking to his class'], books: ['1666281269793-da06484657e8', 'Schoolgirls holding their books'], blackboard: ['1698827623362-f10eadf55a18', 'A teacher at the blackboard with her class'], outdoors: ['1694286068561-3233c946e9be', 'Children sitting outside with their books'], writing: ['1529390079861-591de354faf5', 'A boy bent over his writing'], pupils: ['1791883143730-659fa9d4065b', 'Two pupils reading their textbooks'], board: ['1711062717319-393e424a3538', ''],
  // food
  meal: ['1694286066815-4e17284d61ab', 'A smiling girl holding a boxed meal'], pantry: ['1628717341663-0007b0ee2597', 'Volunteers packing grocery bags'], sorting: ['1732194438313-40cb4261f49b', 'Volunteers sorting donated food'], packing: ['1593113616828-6f22bca04804', 'Volunteers packing food into bags'], boxes: ['1593113646773-028c64a8f1b8', 'Volunteers handing out food boxes'],
  // health
  doctor: ['1585842378054-ee2e52f94ba2', 'A doctor talking with a patient'], dentist: ['1758205307836-0829c799890b', 'A dentist looking at a boy’s teeth'], eyes: ['1770221797840-8f5a095ad7ae', 'A woman having her eyes tested'], baby: ['1721713809623-c42a82a009b8', 'A mother carrying her baby on her back'], care: ['1735792339621-2846f164b78f', 'A woman smiling at the child beside her'],
  // daily life and work
  pump: ['1751609492149-e93de149a832', 'Children and a woman at a village hand pump'], mother: ['1777804309137-b3c36e5d2487', 'A mother and child collecting water'], walk: ['1543181077-099f32f30a1c', 'Women and children carrying water along a dirt road'], farmer: ['1746014929708-fcb859fd3185', 'A farmer harvesting greens'], workshop: ['1637997840847-5e385c00a1a4', 'A small sewing workshop'],
  // relief
  flood: ['1661868673189-863ca3d4b438', 'People crossing a flooded street'], rubble: ['1677233861362-c3aa97f11638', 'Buildings destroyed by an earthquake'], tent: ['1722072577530-3c1be7fdceae', 'Two young girls standing beside a tent'],
  // people
  laugh: ['1509099863731-ef4bff19e808', 'A girl laughing with her neighbors'], smile: ['1543689604-6fe8dbcd1f59', 'Children smiling at the camera'], five: ['1488521787991-ed7bbaae773c', 'Five laughing children making peace signs'], women: ['1742437200899-fe7586b9942e', 'Three women in bright saris talking together'], meeting: ['1779357807569-18d3df9df645', 'Women sitting together at a village gathering'], clipboard: ['1758599668125-e154250f24bd', 'A person filling in a form on a clipboard'], carry: ['1617817546276-80b86dd60151', 'Two men carrying a box of supplies'],
};

// The home page story. Each scene starts with a problem and changes when the visitor puts a hand to it (site/story.js draws them)
// number: a sourced world figure, never Humanity Accord's own results
export const scenes = [
  { id: 'school', scene: 'rope', program: 'education', give: 'Give to education', ask: 'Poverty ties&nbsp;hands.', act: 'Cut the rope', note: 'Drag across it, or keep scrolling.',
    then: 'Free hands go&nbsp;up.', text: 'Fees, books, distance and hunger keep children out of school. We want to clear the way back in, starting with what families and teachers tell us.',
    number: ['273 million', 'children and young people are out of school', 'United Nations, 2026', 'https://unstats.un.org/sdgs/report/2026/goal-04/'] },
  { id: 'food', scene: 'bread', program: 'nutrition', give: 'Give to food', ask: 'Hunger leaves them&nbsp;empty.', act: 'Break the bread', note: 'Pull it apart.',
    then: 'One loaf, many&nbsp;hands.', text: 'Some families need groceries this week. Others need the means to put food on the table all year. We plan for both.',
    number: ['645 million', 'people went hungry in 2025, by UN estimate', 'FAO and UN partners, 2026', 'https://www.fao.org/newsroom/detail/un-report--global-hunger-levels-ease-for-third-consecutive-year-as-regional-disparities-persist/en'] },
  { id: 'health', scene: 'hold', program: 'healthcare', give: 'Give to health care', ask: 'Illness loosens their&nbsp;grip.', act: 'Hold on', note: 'Press anywhere and don’t let go.',
    then: 'Good care doesn’t let&nbsp;go.', text: 'Check-ups, care for mothers and babies, and clear health information, with local clinics that are still there after we leave.',
    number: ['4.6 billion', 'people can’t get the essential health services they need', 'WHO and World Bank, 2025', 'https://www.who.int/news/item/06-12-2025-most-countries-make-progress-towards-universal-health-coverage-but-major-challenges-remain-who-world-bank-report-finds'] },
  { id: 'livelihood', scene: 'water', program: 'poverty-relief', give: 'Give to families', ask: 'Dry ground gives&nbsp;nothing.', act: 'Bring water', note: 'Move across the ground.',
    then: 'Water first. Then a&nbsp;harvest.', text: 'Help with urgent needs comes first. Then the tools, training and small starts a family needs to earn a living.',
    number: ['811 million', 'people live on less than $3 a day, by World Bank estimate', 'World Bank, 2026', 'https://www.worldbank.org/en/news/press-release/2026/10/26/more-and-better-jobs-key-to-putting-poverty-reduction-back-on-track'] },
  { id: 'relief', scene: 'light', program: 'humanitarian-relief', give: 'Give to relief', ask: 'Disaster leaves them in the&nbsp;dark.', act: 'Light the way', note: 'Somebody is in here. Move the match.',
    then: 'Nobody should wait in the&nbsp;dark.', text: 'After a flood, an earthquake or a war, people need food, water and shelter within days. Then they need help to rebuild.',
    number: ['234 million', 'people need emergency aid', 'UN figures for 2027, via the IRC', 'https://www.rescue.org/press-release/new-un-figures-show-234-million-need-humanitarian-aid-irc-warns-must-not-become-new'] },
];

// hero: top of the program's page. face: home page and Programs page. gift: beside the donation form. pos: which part of a photo to keep in view
export const programs = [
  { id: 'education', name: 'Education', hero: 'drawing', heroPos: '60% 60%', face: 'blackboard', facePos: '40% 50%', wide: 'reading', gift: 'reading', short: 'Helping children start school, stay in school and keep learning.', lead: 'Help with fees, books, classrooms and training.',
    body: ['Fees, books, distance and hunger all keep children out of class. We start by asking families and teachers which of these matters most where they live, and work on that first.', 'Support is planned with schools, families and local teachers, so it fits the community and can carry on.'],
    focus: [['School access', 'Fees, uniforms and supplies for families who can’t cover them.', 'books', '58% 50%'], ['Better classrooms', 'Books, furniture and learning materials teachers ask for.', 'window', '46% 50%'], ['Skills for work', 'Practical training for young people ready to earn a living.', 'sewing', '46% 50%']], measure: 'Children enrolled, and still attending a year later' },
  { id: 'nutrition', name: 'Nutrition & Food Security', hero: 'passBread', heroPos: '60% 50%', face: 'meal', facePos: '58% 50%', wide: 'meal', gift: 'meal', short: 'Food for families today, and steadier meals in the months ahead.', lead: 'Groceries, school meals and clean water.',
    body: ['Some families need groceries this week. Others need the means to put food on the table all year. We plan for both.', 'Where we can, food is bought locally, so help also supports nearby farmers and shops.'],
    focus: [['Family food support', 'Staple groceries for households in hardship.', 'pantry', '46% 50%'], ['Meals for children', 'Food at school, where hunger most affects learning.', 'feeding', '66% 50%'], ['Clean water', 'Safe water close to home, because nutrition depends on it.', 'washing', '52% 50%']], measure: 'Households supported, and for how many months' },
  { id: 'healthcare', name: 'Healthcare', hero: 'palm', heroPos: '60% 58%', face: 'care', facePos: '66% 50%', wide: 'dentist', gift: 'care', short: 'Bringing basic care within reach of people who go without it.', lead: 'Check-ups, maternal care and health information, with local clinics.',
    body: ['We want to work with licensed professionals and existing clinics, so that patients still have somewhere to go after we leave.', 'Doctors, nurses and pharmacists can offer their skills through our professional volunteer program.'],
    focus: [['Basic care', 'Check-ups, screening and referral with qualified local partners.', 'eyes', '56% 50%'], ['Mothers and children', 'Support before, during and after birth.', 'baby', '64% 50%'], ['Health knowledge', 'Clear, practical information in the languages people speak.', 'doctor', '40% 50%']], measure: 'Patients seen, and referrals completed' },
  { id: 'poverty-relief', name: 'Poverty Relief', hero: 'planting', heroPos: '60% 60%', face: 'farmer', facePos: '52% 50%', wide: 'farmer', gift: 'harvest', short: 'Practical help that eases hardship and opens a way out of it.', lead: 'Help with urgent needs, tools, training and steady support.',
    body: ['Hardship looks different in every household: rent, medicine, a broken tool, a lost job. Help should be just as specific.', 'Our aim is support that restores choice, so families can plan further than the next day.'],
    focus: [['Essential support', 'Help with urgent household needs.', 'boxes', '38% 50%'], ['Earning a living', 'Tools, training and small starts for people ready to work.', 'workshop', '46% 50%'], ['Widows and orphans', 'Steady support for families who have lost a parent.', 'mother', '34% 50%']], measure: 'Families supported, and what changed for them' },
  { id: 'humanitarian-relief', name: 'Humanitarian Relief', hero: 'flood', heroPos: '50% 60%', face: 'tent', facePos: '54% 50%', wide: 'tent', gift: 'tent', short: 'Food, water and shelter when disaster or conflict strikes.', lead: 'Food, water and shelter in the first days, and help to rebuild.',
    body: ['Floods, earthquakes and conflict can take everything in a day. We want to deliver essentials through trusted partners already on the ground.', 'We will only appeal for funds when we have a safe, lawful way to deliver the help.'],
    focus: [['Essentials first', 'Food, safe water, hygiene supplies and shelter.', 'packing', '44% 50%'], ['Trusted partners', 'Working with groups who know the area and its people.', 'meeting', '40% 50%'], ['Recovery', 'Staying to help families repair, replant and return.', 'rubble', '50% 50%']], measure: 'People reached, with delivery records' },
];

// The campaign on the blackboard. It is a goal, not a result. Change stage as it moves on: 0 planning, 1 budget, 2 fundraising, 3 report
export const campaign = {
  title: '1,000&nbsp;Children. 1,000&nbsp;Futures.', marks: 1000, stage: 0, stages: ['Planning', 'Budget', 'Fundraising', 'Report'], program: 'education',
  text: 'A proposed education campaign to help 1,000 children begin or return to school, and stay there. We are still planning it, so it isn’t raising money yet.',
  facts: [['Who it’s for', 'Children out of school or at risk of leaving'], ['Goal', '1,000 children supported in education'], ['Place and budget', 'Published here before we ask anyone for money']],
};
export const initiativeShows = [['The plan', 'Where it is, who it’s for and what we aim to change.', 'meeting'], ['The budget', 'What it costs and how much has been raised.', 'clipboard'], ['The progress', 'Photos and updates while the work is going on.', 'blackboard'], ['The report', 'What was done, what was spent and what we learned.', 'signing']];

// How a project runs. These describe what Humanity Accord plans to do, so keep them true
export const projectSteps = [
  ['meeting', 'We ask first', 'Families, teachers and local leaders tell us what’s needed and what’s already there.'],
  ['clipboard', 'We plan it and price it', 'Each project gets a place, a goal and a budget, and we publish them before asking for money.'],
  ['carry', 'We deliver with local partners', 'Gifts for a named project are tracked and used for that project. Where we can, we buy locally.'],
  ['pupils', 'We report back', 'You’ll be able to read what was done, what was spent and what we’d do differently.'],
];

// Story types: each has a place on Home and Stories, and its own page at /stories/<id>. Nothing real is published yet
export const updates = [
  { id: 'beneficiary-stories', kind: 'Beneficiary stories', photo: 'smile', pos: '50% 50%', hero: 'women', heroPos: '50% 30%', second: 'care', title: 'People’s own accounts', text: 'Told with consent, and with names changed when someone asks.', body: 'Stories from the people our projects are for: what life was like before, what changed, and what is still hard.',
    points: ['The person’s own words, with no made-up quotes', 'Names changed whenever someone asks', 'A parent or guardian’s agreement for every child'], first: 'The first stories will appear here once our first projects report back.', next: ['/programs', 'See our programs'] },
  { id: 'field-reports', kind: 'Field reports', photo: 'pump', pos: '26% 50%', hero: 'pump', heroPos: '50% 60%', second: 'mother', title: 'What our teams see', text: 'What was delivered, what it cost and what we would do differently.', body: 'Short reports from the places where we work, so you can see how a project went and not only how it was planned.',
    points: ['What was delivered, and how many people it reached', 'What it cost', 'What went wrong, and what we’d do differently'], first: 'The first report will appear here once our first project is under way.', next: ['/programs', 'See our programs'] },
  { id: 'project-updates', kind: 'Project updates', photo: 'lesson', pos: '66% 50%', hero: 'lesson', heroPos: '50% 40%', second: 'writing', title: 'Progress on each initiative', text: 'Regular notes from start to finish, including delays.', body: 'Notes on each initiative, from the first plan to the final report, so you can follow a project you care about.',
    points: ['What stage the project has reached', 'How much has been raised and spent', 'Any delays, and the reasons for them'], first: 'Updates will start here when our first initiative opens.', next: ['/initiatives', 'See our initiatives'] },
  { id: 'photos-and-video', kind: 'Photos and video', photo: 'walk', pos: '50% 50%', hero: 'walk', heroPos: '50% 60%', second: 'outdoors', title: 'Pictures from each project', text: 'Only images we have permission to share.', body: 'Pictures and short films from our projects, so you can see the work for yourself.',
    points: ['Only images we have permission to share', 'No staged scenes', 'Nothing that could put someone at risk'], first: 'The first pictures will appear here once our first project is under way.', next: ['/get-involved', 'Get involved'] },
  { id: 'news', kind: 'News', photo: 'sorting', pos: '50% 50%', hero: 'boxes', heroPos: '40% 40%', second: 'sorting', title: 'Announcements', text: 'New partners, appointments, events and milestones.', body: 'What’s happening at Humanity Accord, from new partners to events you can join.',
    points: ['New partnerships', 'Board and staff appointments', 'Events you can join', 'Milestones in our projects'], first: 'Our first announcement will appear here.', next: ['/get-involved', 'Get involved'] },
];
export const storyRules = ['We ask permission first, and people can change their mind later.', 'For children, a parent or guardian must agree.', 'We don’t stage photos or make up quotes.', 'We leave out details that could put someone at risk.'];

export const values = [
  ['Dignity', 'We ask people what they need, and we describe them the way they’d describe themselves.', 'palm', '58% 50%'],
  ['Compassion', 'We help because someone needs it. Faith, background and politics don’t come into it.', 'grip', '46% 70%'],
  ['Integrity', 'If we get something wrong, we say so and put it right.', 'signing', '56% 50%'],
  ['Openness', 'Our plans, spending and results are published for anyone to read.', 'wrists', '50% 50%'],
];
export const promises = ['Board members declare conflicts of interest and step back from related decisions.', 'Gifts for a named project are tracked and used for that project.', 'Reports and policies are published on this site once they’re approved.'];

// [role, what it does, full name, short biography, photo]. The last three stay empty until someone is appointed
export const board = [['Board Chair', 'Leads the board and its meetings'], ['Vice Chair', 'Steps in for the chair'], ['Secretary', 'Keeps the minutes and official records'], ['Treasurer', 'Oversees budgets, accounts and financial reports']];

// Registration details to publish: [item, what it is, value]. A value shows as soon as it is filled in
export const registration = [['Legal name', 'The name we’re incorporated under', ''], ['State of incorporation', 'Where the organization is registered', ''], ['EIN', 'Our federal employer identification number', ''], ['Federal tax-exempt status', 'Stated only once the IRS has confirmed it', ''], ['Charitable solicitation registration', 'Where we’re registered to ask for donations', '']];

// [document, what it covers, file]. Put PDFs in site/docs/ and write the path, e.g. '/docs/bylaws.pdf'
export const documents = [
  ['Registration', [['Articles of incorporation', 'Our founding registration', ''], ['EIN confirmation', 'Our federal employer identification number', ''], ['IRS tax-exempt determination', 'Published if and when recognition is granted', '']]],
  ['Governance and policies', [['Bylaws', 'How the board is chosen and makes decisions', ''], ['Conflict-of-interest policy', 'How board members declare and step back from conflicts', ''], ['Safeguarding policy', 'How we protect children and vulnerable adults', '']]],
  ['Reports', [['Annual report', 'What we did and what we learned each year', ''], ['Financial summary', 'Income, spending and reserves', ''], ['Project reports', 'Results for each completed initiative', '']]],
];

export const giving = { amounts: [25, 50, 100, 250], start: 50 };
export const faq = [
  ['Is my donation tax-deductible?', 'Not necessarily. Incorporation and an EIN do not by themselves make gifts deductible. We will state our tax status on the <a href="/transparency">Transparency page</a> once it is confirmed.'],
  ['Will I get a receipt?', 'Yes. A receipt will be emailed to you after each gift, including every monthly payment.'],
  ['Can I choose where my gift goes?', 'Yes. You can support one program, or give to the general fund and let us use it where it is needed most.'],
  ['How do I stop a monthly gift?', 'You will be able to change or cancel it yourself, at any time, through a link in every receipt.'],
  ['Is my card information safe?', 'Payments will be handled by Stripe on its own secure checkout. Card numbers never reach this website.'],
];
export const otherWays = [
  ['Through your employer', 'Many companies match what their staff give. Ask your HR team, and tell us if they need any paperwork from us.'],
  ['By check', 'Contact us first and we’ll tell you who to make it out to and where to post it.'],
  ['Goods or services', 'Medical supplies, books, transport, storage and printing can all help. Ask before sending anything, so it’s something we can use.'],
  ['With other people', 'Hold a dinner, a walk or a school drive, and <a href="/get-involved#fundraise">we’ll help you set it up</a>.'],
];

// Five ways to help. Each is a tab with its own form on /get-involved
export const ways = [
  { id: 'volunteer', name: 'Volunteer', line: 'Events, packing, office work or help from home', photo: 'packing', text: 'Help at events, pack and distribute supplies, or support us from home.', button: 'Register as a volunteer' },
  { id: 'professional', name: 'Offer a professional skill', line: 'Medicine, teaching, law, accounts, design', photo: 'dentist', text: 'Doctors, teachers, engineers, accountants, lawyers and designers: your training can go further.', button: 'Offer your skills' },
  { id: 'partner', name: 'Bring your company', line: 'Partnerships built around your people or products', photo: 'boxes', text: 'Build a partnership around your people, your products or your expertise.', button: 'Start a conversation' },
  { id: 'sponsor', name: 'Sponsor a program', line: 'Or an initiative, or an event', photo: 'reading', text: 'Sponsor a program, an initiative or an event, with clear reporting on how it is used.', button: 'Ask about sponsorship' },
  { id: 'fundraise', name: 'Raise funds locally', line: 'A dinner, a walk, a school drive', photo: 'five', text: 'Run a dinner, a walk, a school drive or a birthday appeal. Talk to us first so it’s set up properly.', button: 'Tell us your idea' },
];
export const afterYouWrite = [['We reply', 'A person reads your message and answers by email.'], ['We talk', 'A short call about what you’d like to do and when you’re free.'], ['We check', 'Some roles need references or a background check, especially any work near children.'], ['You start', 'You’ll have one person to contact and a clear task.']];

export const policies = {
  privacy: { title: 'Privacy Policy', desc: 'What information Humanity Accord collects and how it is used.', parts: [
    ['What we collect', 'We collect what you choose to send us: your name, email, phone number, message, and a CV if you attach one. If you donate, we also receive your donation amount and contact details from our payment provider.'],
    ['How we use it', 'We use it to answer you, arrange volunteering, process and acknowledge gifts, and send news if you asked for it. We do not sell or rent personal information.'],
    ['Payments', 'Card details are entered on Stripe’s checkout and handled by Stripe. We do not see or store full card numbers.'],
    ['Newsletters', 'We only email people who opted in. Every newsletter has an unsubscribe link.'],
    ['Children', 'We share a child’s story or image only with permission from a parent or guardian, and never with details that could put the child at risk.'],
    ['Your choices', 'You can ask to see, correct or delete the information we hold about you by contacting us. Some donation records must be kept by law.']] },
  terms: { title: 'Terms of Use', desc: 'The terms for using the Humanity Accord website.', parts: [
    ['Using this site', 'You are welcome to read, share and link to this site for lawful purposes. Please don’t misuse the forms or try to disrupt the service.'],
    ['Our content', 'The Humanity Accord name, logo, text and images belong to Humanity Accord or are used with permission. Please ask before reusing them.'],
    ['Accuracy', 'We work to keep this site correct and up to date. If you find a mistake, tell us and we will look into it.'],
    ['Links to other sites', 'We link to other organizations for convenience. We are not responsible for what they publish.'],
    ['Governing law', 'These terms are governed by the laws of the Commonwealth of Virginia.']] },
  refunds: { title: 'Donation and Refund Policy', desc: 'How donations to Humanity Accord are used and when they can be refunded.', parts: [
    ['How gifts are used', 'Gifts to a program or initiative are used for that purpose. General fund gifts are used where they are needed most. If a project is fully funded or can’t go ahead, we will use the gift for the closest similar work.'],
    ['Mistakes', 'If you gave the wrong amount or gave twice, contact us within 30 days and we will refund the error to the original payment method.'],
    ['Monthly gifts', 'You can cancel a monthly gift at any time. Cancelling stops future payments and does not refund past ones.'],
    ['Receipts', 'You will receive an email receipt for each gift. It will state our tax status as it stands on that date.']] },
};
