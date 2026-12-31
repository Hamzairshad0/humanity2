# Humanity Accord: the story site

One page about hands. It opens on two tied hands, and the visitor uses their own to change five scenes:

1. Education: cut the rope
2. Food: break the bread
3. Health care: press, and don't let go
4. Earning a living: bring water to dry ground
5. Disaster relief: carry a match through the dark

Then "Yours are free", the five programs, giving, what happens after a gift, about, questions and volunteering.

Nobody has to do anything: each scene also plays from its button, or by itself when the visitor keeps scrolling. It works with a mouse, a finger or a keyboard, and there is a still version for people who turn animations off.

- Text and photos: `build.mjs`, then run `npm run build`. It writes `site/index.html`
- Look: `site/style.css`. The scenes: `site/app.js` (one block per scene)
- Preview: `npm run preview`, then open http://localhost:4184

Nothing to install: it needs only Node. `vercel.json` tells Vercel to build it and publish the `site` folder.

## Before it goes live
- Search engines are kept out by the `noindex` tag in `build.mjs`. Remove it on launch day
- Donations and the volunteer form aren't connected. Both say so when used
- The email and address in the footer are placeholders
- The name is plain text until the approved logo arrives
- Photos are temporary Unsplash ones, loaded from their site. Replace them with the charity's own
- The five world figures come from UN agencies and the World Bank, each with a link. They are not Humanity Accord's results, so keep it that way
- The client has to approve the wording
