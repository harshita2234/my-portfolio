// EVERYTHING YOU CAN READ ON THE SITE IS IN THIS FILE.
//
// Change a text:      edit the words between the quotes, save, reload the page.
// Add a project:      copy one block { ... }, from its first bracket to the comma after its last one, paste it where it
//                     should come in the story, and change the words. The menu, the TV, All Projects and the form
//                     all pick it up by themselves.
// Hide a project:     add  hidden: true,
// Change the order:   move the blocks.
//
// An apostrophe inside '...' has to be ’ (or use "..." around the text). If the page stays empty after a change,
// a quote or a comma is missing: the browser's console names the line.

window.SITE = {
  // Where the form sends its messages. Formspree passes them on to the email address set in its dashboard.
  sendTo: 'https://formspree.io/f/mjyrzbjl',

  // ---------------------------------------------------------------- the first page
  welcome: {
    tab: 'Hello',
    big: 'Come on in',
    title: "Hey, I'm Harshita.",
    text: 'I like making stuff. What kind of stuff? Scroll or use the arrows to change the channel and see something new.',
    start: 'Show me',
    contact: 'Work with me',
    colours: { wall: '#f95f35', tv: '#fff1d8', ink: '#2a0f08', word: '#ffd9b8' },
  },

  // ---------------------------------------------------------------- the projects, in the order of the story
  // The story is a circle: after the last project comes the first page again.
  //
  // Needed:    id        short name for the web address, only letters and dashes
  //            name      the project's name
  //            kind      'Playful', 'Serious', 'Papers'... each kind becomes a filter on All Projects
  //            about     what it is, for All Projects
  // On the TV: big       the huge word behind the TV (\n starts a new line)
  //            title, text, play (the bold line, if there is one), more (the link)
  //            colours   wall = background, tv = the TV itself, ink = text, word = the huge word
  //            tab       a shorter name for the menu
  //            tv: false      leaves it out of the TV story, so that it is on All Projects only
  // Looks:     look      fonts, buttons and wallpaper, from js/skins.css: 'sneeze', 'oncall', 'murdoku', 'paper', 'legal', 'farm'
  //            quiet: true    a serious project: the TV holds still and nothing bounces
  // To show:   demo      a game from js/games. Without one, the TV shows the short film or the picture, or else the name on a title card
  //            film, loop, poster    the full film, a short silent one, and a still picture (640 x 480 or that shape fits the TV best)
  //            parts     what is bolted onto the TV, from js/parts.js, for a project without a game
  //            live      the real thing as an HTML page, to run in a frame on All Projects
  //            soon      one line for the tile when there is nothing to show yet
  //            facts     [['Short label', 'One sentence'], ...]
  projects: [
    {
      id: 'sneeze-shield',
      name: 'Sneeze Shield',
      kind: 'Playful',
      look: 'sneeze',
      colours: { wall: '#ffc93a', tv: '#6fb4ec', ink: '#231708', word: '#ff8a2b' },
      big: 'Achoo',
      title: 'Stuff that hides a sneeze.',
      text: 'Sneeze Shield is a Mac app that sees a sneeze coming on your face, and mutes your mic before the achoo.',
      play: 'Rub the nose on the TV until it sneezes. The app does the rest by itself.',
      more: 'Watch the film',
      demo: 'sneeze',
      film: 'media/sneeze-full.mp4', loop: 'media/sneeze-loop.mp4', poster: 'media/sneeze.jpg',
      tile: '#8fc7e8',
      about: 'A Mac menu bar app that sees a sneeze coming on your face and mutes your mic before the achoo. When the sneeze is over, the mic comes back by itself.',
      facts: [
        ['Works today', 'In the test film, 5 of the 6 sneezes facing the camera were silent from start to finish. In 10.7 minutes of people talking, it muted once by mistake.'],
        ['Not yet', 'Laughing, yawning and real sneezes at a webcam are still untested.'],
        ['Private', 'Runs on your Mac. No pictures or sound are saved or sent.'],
      ],
    },
    {
      id: 'who-broke-production',
      name: 'Who Broke Production?',
      kind: 'Playful',
      look: 'oncall',
      colours: { wall: '#1a1546', tv: '#ff5fa8', ink: '#f7f1ff', word: '#43309e' },
      big: '02:47',
      title: 'Stuff that breaks at 02:47.',
      text: 'Who Broke Production? is a browser game about being on call. Seven teams, seven theories, and nobody to blame.',
      play: 'The alarm is yours. Press “I’m on it”, open a clue, then call the team that can fix it.',
      more: 'Watch the real game',
      demo: 'oncall',
      film: 'media/oncall-full.mp4', loop: 'media/oncall-loop.mp4', poster: 'media/oncall.jpg',
      tile: '#17133f',
      about: 'A browser game about being on call. Something breaks, seven teams have seven theories, and you lead the way back.',
      facts: [
        ['Works today', 'Three levels, each ending with one question: what stops it next time?'],
        ['Good to know', 'The company is made up. The real incident at the end of each level isn’t.'],
        ['Plays in', 'Any modern browser, so the finished site can host the whole game.'],
      ],
    },
    {
      id: 'murdoku-helper',
      name: 'Murdoku Helper',
      kind: 'Playful',
      look: 'murdoku',
      colours: { wall: '#a4d3f7', tv: '#1f55c4', ink: '#0d1c3c', word: '#ffffff' },
      big: 'Whodunit',
      title: 'Stuff for catching murderers.',
      text: 'Murdoku is an online murder puzzle by Manuel Garand. I made the notepad for it: it tracks who can’t be where, and leaves the guessing to you.',
      play: 'Here is a tiny case to try it on. Stuck? Press Answer.',
      more: 'More about Murdoku Helper',
      demo: 'murdoku',
      tile: '#f6f4ef',
      about: 'A notepad for <a href="https://murdoku.com">Murdoku</a>, the online murder puzzle by Manuel Garand. Mark who could be where, place someone, and their row and column close by themselves. Here is a tiny case to try it on.',
      facts: [
        ['Works today', 'Pencil and pen, crosses, walls, obstacles, undo, and grids up to 20 by 20.'],
        ['Good to know', 'The puzzles are his, the helper is mine. It keeps your notes, and doesn’t solve the murder for you.'],
      ],
    },
    {
      id: 'gap-finder',
      name: 'Gap Finder',
      kind: 'Serious',
      look: 'paper',
      quiet: true,
      colours: { wall: '#eceef1', tv: '#3b4049', ink: '#14161a', word: '#c3c9d3' },
      big: 'Find\nthe gap',
      title: 'Stuff nobody has studied yet.',
      text: 'Gap Finder joins two known facts, works out what follows, and searches papers and code to see whether anyone has studied it.',
      play: 'Pick any two facts on the screen, and see what follows.',
      more: 'More about Gap Finder',
      demo: 'gap',
      tile: '#ffffff',
      about: 'Joins documented facts into a graph, reads off what they imply, then searches papers and code to see whether anyone has studied it.',
      facts: [
        ['Works today', 'It checks each idea against up to nine sources and draws the graph as it grows.'],
        ['Good to know', 'An implied problem is a hypothesis. An experiment still has to show it.'],
      ],
    },
    {
      id: 'legal-simplifier',
      name: 'Legal Simplifier',
      kind: 'Serious',
      look: 'legal',
      quiet: true,
      parts: 'legal',
      colours: { wall: '#bcd9b8', tv: '#245036', ink: '#14241a', word: '#b5121b' },
      big: 'Objection!',
      title: 'Stuff that reads the small print.',
      text: 'AI can rewrite a contract in simple words. Legal Simplifier checks whether the simple version still says what the contract says, and marks the part that changed.',
      more: 'More about Legal Simplifier',
      poster: 'media/legal-simplifier.jpg',
      tile: '#bcd9b8',
      about: 'AI can rewrite a contract in simple words, and change what it says on the way. This compares the simple version with the contract, fact by fact, and shows where they stop saying the same thing. The picture is the real app, checking one of its own made-up examples.',
      facts: [
        ['Works today', 'It marks each fact that changed in both texts, says what is different, and can have the broken part fixed.'],
        ['Not yet', 'People with legal training are still to check how often it is right. No Hindi reader has checked its Hindi either.'],
        ['Good to know', 'It isn’t legal advice, and a clean result isn’t proof.'],
      ],
    },
    {
      id: 'agriconnect',
      name: 'AgriConnect',
      kind: 'Serious',
      tv: false,
      look: 'farm',
      tile: '#cfe8c9', tileInk: '#12301a',
      soon: 'Demo coming soon.',
      about: 'An Android app where small farmers sell their crops straight to buyers.',
      facts: [
        ['Built with', 'Kotlin and Firebase.'],
      ],
    },
    // A starting point for the first paper. Take out  hidden: true  when it is ready.
    {
      hidden: true,
      id: 'first-paper',
      name: 'Name of the paper',
      kind: 'Papers',
      tv: false,
      look: 'paper',
      quiet: true,
      tile: '#e6e9ef',
      soon: 'The main figure goes here.',
      about: 'What the paper found, in one sentence.',
      facts: [
        ['Read it', 'Where the PDF is, and how to cite it.'],
      ],
    },
  ],

  // ---------------------------------------------------------------- the All Projects button, and what the TV says about it
  button: {
    text: 'All Projects',
    praise: ['Great choice!', 'Ooh, good pick.', 'You have taste.', 'Go on, click it.'],
    quietPraise: 'Good choice.',
  },

  // ---------------------------------------------------------------- the form, and the button to it on each project
  form: {
    title: 'Work with me',
    join: 'Work on this with me',
    wants: ['Use it', 'Break it', 'Build it with you'],
    anything: 'Something new',
    note: 'What do you have in mind?',
    sent: 'Sent. I’ll write back to you.',
  },

  // The paint pots for the TV
  paints: { Cream: '#fff1d8', Sky: '#6fb4ec', Pink: '#ff5fa8', Mint: '#6fd0b0', Tomato: '#f4502a' },
};
