# Yorbelnet

## Build and Preview

Tested with Node 26.13.1.

```sh
npm install
npm run build
npm run preview
```

Output folder: `dist/`

## Rebuild Checks

**Shared layout:** `src/layouts/PageLayout.astro`.
Affected pages:
[Home](https://yorbelnetfinal.netlify.app/),
[Games](https://yorbelnetfinal.netlify.app/games/),
[Tak 1](https://yorbelnetfinal.netlify.app/games/tak1/),
[Tak 2](https://yorbelnetfinal.netlify.app/games/tak2/),
[Tak 3](https://yorbelnetfinal.netlify.app/games/tak3/),
[History & Legacy](https://yorbelnetfinal.netlify.app/history/),
[About](https://yorbelnetfinal.netlify.app/about/)

**Collection source:** `src/pages/games/*.md`. Adding `tak3.md` updated the
[Games index](https://yorbelnetfinal.netlify.app/games/) and created its
[detail page](https://yorbelnetfinal.netlify.app/games/tak3/).

## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

My site is for people curious about old niche video games, specifically the Tak and the Power of Juju series. One thing they may come to my website to do is to find out about the history of the games' development.

From any page on the site, the visitor has access to every other page from the navigation bar (individual game pages are accessible through a dropdown menu that appears when they hover over the "Games" option). From the Home page, there are large buttons linking to the Games, History & Legacy, and About pages. From the Games page, all 3 individual game pages are linked to, and each of those link back to the Games page. There is also a darkmode toggle and a "contact me" form at the bottom of every page.

I placed the Fun Fact component on the front page because I wanted it immediately and quickly accessible for visitors. I figured that if someone wants to load a quick random fact, they would want to quickly access it instead of needing to search through the entire website for it. And it is hideable with a button (which is saved as a preference in the browser) for more regular users who don't want it cluttering the homepage.

The shared layout (`src/layouts/PageLayout.astro`) and game page layout (`src/layouts/GameLayout.astro`) are in the layouts folder. The page content is all defined in the pages folder, and the component is `public/fun-fact.js` in the public folder.

The generator (Astro) produces a dist folder containing all of the necessary files for the website, including all of the HTML files built by Astro from the .astro files. When a visitor uses the component, Javascript is run, making a call to my custom Fact Juju API, retrieving a fact as a string, and displaying it to the visitor in the component's internal text.

### 2. Testing and Failure Recovery

**Success:** A random fact appears with "Fun fact successfully loaded!"  
**Blocked:** The message changes to "Fun fact failed to load." and the old fact stays visible.  
**Retried:** Clicking the button again loads a new fact without reloading the page.

With JavaScript disabled, visitors can still read every page and use all the navigation. The fun fact box shows "Fun facts do not work without JavaScript... :(" instead of a fact.

`fetchFact()` in `public/fun-fact.js` handles the request, with failures going to its `catch` block. The `<noscript>` tags in `src/layouts/PageLayout.astro` and `src/pages/index.astro` handle disabled JavaScript.

### 3. Technical Explanation

**A. Static Rendering:**

The *Tak2: The Staff of Dreams* page's HTML is generated at build time, when `npm run build` runs. Before the JavaScript runs, the entire page is fully visible and functional except for the theme button and the saved theme preference. You can see this by opening the [page](https://yorbelnetfinal.netlify.app/games/tak2/) and viewing its source, since all of the text is already there in the HTML.

### 4. Respond to a Changed Requirement

**A. The API Is Frequently Unavailable:**

The change I would make would be to always save the last fetched fact and to display that as well as a message making it clear that it's not current instead of an error message when a fetch fails. The only source file I would change is `fun-fact.js`. I would add code saving the fact to localStorage when it's fetched as well as replace the error code with the saved fact and the disclaimer, unless there is no saved fact (in which case, it would display an error message as before). The tradeoff is that if the disclaimer is not clear enough, users may get confused as to why they are seeing the same fact over and over. To test it, I would load a fact, block the API, and reload to check that the saved fact and label appear. Then I would clear localStorage and reload with the API still blocked to check that the failure message appears.

### 5. Evaluate an AI Code Review

![Code excerpt from GameLayout.astro, part 1](screenshots/SS1.png)

![Code excerpt from GameLayout.astro, part 2](screenshots/SS2.png)

![Code excerpt from GameLayout.astro, part 3](screenshots/SS3.png)

![Review prompt](screenshots/SS4.png)

![AI response, part 1](screenshots/SS5.png)

![AI response, part 2](screenshots/SS6.png)

![AI response, part 3](screenshots/SS7.png)

The AI recommended storing the songs as one list in the frontmatter instead of as `song1`, `song2`, and `song3`, and then using `.map()` to display them. My code supports its reasoning, since `src/layouts/GameLayout.astro` has the same line for the song link written out 3 times with only the number being different. I also already do the same thing it's suggesting in `src/pages/games.astro` to display all of the game cards.

I would adopt the suggestion because right now, if I wanted to change something about the song links, I would have to change it in 3 different places. The only downside is that I would have to rewrite the songs in all 3 game files (`tak1.md`, `tak2.md`, and `tak3.md`), but that's not a lot of work. Before making the change, I would check the song names, order, and links on each game page so that I have something to compare to, and then make sure they're all still the same after rebuilding.

## Extra Credit

My single-page app is a quiz at the bottom of the [Games page](https://yorbelnetfinal.netlify.app/games/) that tells the visitor which Tak game they should play. All of the code for it is in `public/game-recommender.js`.

The form's submit handler is the function inside `quiz.addEventListener('submit', ...)`. It calls `fetch()` with the method `POST`, the header `Content-Type: application/json`, and the visitor's answers as the body (`JSON.stringify({ inputs: { answers: answers } })`).

When the API sends the answers back, `pickWinner()` adds up the scores and picks a game, which gets put in the URL. Then `refreshView()` reads the URL and calls `showResult()`, which hides the quiz and shows only the winning game.

If I removed `preventDefault()`, the browser would submit the form the normal way, which reloads the page. The quiz would start over and the visitor would never see their result.
