# Humanity Accord: the story site

A charity website about hands. The home page is a short story in two scenes. Each one is told line by line, and then the visitor does one thing:

1. Education: a rope goes round two wrists, one turn for each thing that keeps a child out of school. Cut it. The marks stay
2. Health care: a child's hand loses its colour and its pulse. Press and hold, and it comes back. Let go too early and it slips

Then "Yours are free". Nobody has to do anything: each scene also plays from its button, or by itself when the visitor keeps scrolling. "Skip the story" jumps past both, going back up never restarts a finished scene, and "Watch again" does. It works with a mouse, a finger or a keyboard, and there is a still version for people who turn animations off.

The pain is in the hands and the words, not in photos of suffering people, because the client's brief asks for dignified pictures. The story lines are general, not a real person's story.

The other pages: about, programs (and one page for each of the five), initiatives, get involved, donate, stories (and one page for each kind), transparency, contact, three policies and a "page not found" page.

## Files
- `content.mjs`: all the text and photos. Start here for any wording change
- `build.mjs`: the page templates. `npm run build` writes the pages into `site/`
- `site/style.css`: the look. `site/story.js`: the two scenes. `site/img`: the hands and the rope, already cut out so the page opens quickly. `site/app.js`: menu, forms, giving and the chalk marks
- Preview: `npm run preview`, then open http://localhost:4184

Nothing to install: it needs only Node. `vercel.json` tells Vercel to build it and publish the `site` folder.

## Before it goes live
- Set `preview` to `false` in `content.mjs`. Until then search engines are kept out. The build stops if the email and address are still placeholders
- Donations, the newsletter and all the forms aren't connected. Each one says so when it is used
- The name is plain text until the approved logo arrives (`org.logo` in `content.mjs`)
- Photos are temporary Unsplash ones, loaded from their site. Replace them with the charity's own
- The five world figures come from UN agencies and the World Bank, each with a link. They are not Humanity Accord's results, so keep it that way
- "1,000 Children. 1,000 Futures." is described as a plan that isn't raising money yet
- Board names, legal name, EIN, tax status and documents are still needed from the client
- The client has to approve the wording, including the policies
