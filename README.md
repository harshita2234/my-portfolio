# Harshita makes stuff

A portfolio on one retro television. Two pages, plain HTML, CSS and JavaScript, nothing to install or build.

**See it: https://harshita2234.github.io/my-portfolio/**

## Change something

| To change | Open |
|---|---|
| any text, colour or the order of the projects | `content.js` |
| fonts, buttons, wallpaper and marker of a project | its block in `js/skins.css` |
| a game on the TV | its file in `js/games/` |
| the parts bolted onto the TV | `js/parts.js` |

Save, then reload the page.

## Add a project

1. Open `content.js` and copy one project, from its `{` to the `},` after it. Paste it where it should come in the story.
2. Change the words. Only `id`, `name`, `kind` and `about` are needed. The list above the projects explains the rest.
3. Put its film or picture in `media/`, if it has one.

The menu, the TV, All Projects, the filters and the form pick it up by themselves. Without a game, the TV shows the project's short film, or else its name on a title card.

`hidden: true` keeps a project out of the site until it is ready. `tv: false` keeps it on All Projects only.

**A new look:** copy a block in `js/skins.css`, give it a new name, and use that name as `look`. New fonts also go into the Google Fonts link at the top of `index.html` and `all-projects.html`.

**A new game:** add `js/games/<name>.js` (copy `gap.js`, the shortest), load it in both pages next to the others, and use the name as `demo`.

## Look at it on your own computer

Double-clicking `index.html` works for everything except sending the form. For that too, run this in this folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

If the page stays empty after a change, a quote or a comma is missing in `content.js`. The browser's console names the line.

## Put it online

Push to `main`. GitHub Pages serves this repo, so the change shows on https://harshita2234.github.io/my-portfolio/ a minute or two later. Everything here is public, unfinished projects too.

## The form

It sends each message as an email through [Formspree](https://formspree.io), free for 50 messages a month. `sendTo` in `content.js` is the address of the form there. Which inbox the messages go to is set in Formspree's dashboard, so the email address isn't on the site.
