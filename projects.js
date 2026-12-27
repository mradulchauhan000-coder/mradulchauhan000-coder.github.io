/* ------------------------------------------------------------------
   THE ONLY FILE YOU NEED TO CHANGE

   To add a project: copy one block from { to }, paste it where you
   want it in the list, and change the words. The page does the rest.

   name     title of the project
   type     Product film, Story film, Documentary, Company work ...
   length   for example  1 min
   about    one or two short sentences
   credit   who did what, and with which tools
   big      true  = full width.  false = two in a row
   poster   the still picture people see first (1600 x 900)
   loop     5 to 15 second silent clip that plays by itself (mp4)
   film     the full film with sound (mp4)
   youtube  use this instead of film for long videos, for example  dQw4w9WgXcQ
   hide     true  = keep it here, but don't show it yet

   Leave out any line you don't need.
------------------------------------------------------------------- */
window.SITE = {
  // written in two parts so simple spam bots can't copy it. Leave it as '' to show only LinkedIn.
  email:    ['mradul.chauhan000', 'gmail.com'].join(String.fromCharCode(64)),
  linkedin: 'https://www.linkedin.com/in/mradul-chauhan-779730326',
  behance:  '',      // add the link when your page has projects on it
  resume:   ''       // for example  m/Mradul_Chauhan_Resume.pdf
};

window.PROJECTS = [
  {
    name: "Gist",
    type: 'Product film',
    length: '1 min',
    about: "A launch film for an app that finds the part of a long voice note that needs you. The voice note becomes the film: its bars turn into a beach, a wedding drum, a runway and a city.",
    credit: "Personal work, the app is made up. My part: concept choice, story and visual direction, final decisions. Animation built with Claude and finished in After Effects, 3D pictures from Gemini and Blender, voice from elevenlabs.io. Music: Pop Track 03 by Lily J, Mixkit.",
    big: false,
    poster: 'm/gist-poster.webp',
    loop: 'm/gist-loop.mp4',
    film: 'm/gist.mp4',
    skim: 'm/gist-skim.mp4',
    wave: [8,9,54,99,73,77,53,15,52,84,69,58,22,13,90,53,29,78,79,86,42,45,40,94,49,47,55,74,75,49,37,40,71,66,28,69,19,2,99,86,47,43,42,93,86,49,44,39,37,83,98,51,39,28,68,63,40,42,69,67,35,64,71,73,57,35,31,29,35,90,99,48,41,42,64,78,48,19,99,88,40,39,91,98,63,49,55,67,60,60,38,59,82,61,84,50,83,67,58,55,36,35,80,98,81,76,99,50,34,27,98,85,59,42,31,90,89,73,85,39,38,47,41,37,29,62,27,76,61,45,34,29,23,5,1,0,0,0,0,0]
  },
  {
    name: "Trueline",
    type: 'Product film',
    length: '1 min 6 s',
    about: "A mother gets a call in her son's voice, asking for money. Trueline is an app that holds the payment and calls the real son to check.",
    credit: "Personal work, the app is made up. My part: concept choice, story and visual direction, final decisions. Animation built with Claude and finished in After Effects, characters from Gemini, voices from elevenlabs.io, music from Mixkit.",
    big: false,
    poster: 'm/trueline-poster.webp',
    loop: 'm/trueline-loop.mp4',
    film: 'm/trueline.mp4',
    skim: 'm/trueline-skim.mp4',
    wave: [30,24,23,7,73,54,82,36,73,89,29,92,37,73,80,55,80,38,63,78,39,75,89,27,33,99,77,53,50,99,68,45,13,2,76,51,14,88,37,78,24,39,92,52,51,29,83,58,59,99,45,41,47,19,22,19,42,36,24,33,76,73,65,18,78,71,46,13,12,99,82,45,21,22,83,70,25,25,40,99,74,50,48,47,34,67,68,84,81,30,34,64,53,69,25,12,72,45,93,31,75,20,80,67,21,33,81,51,74,69,11,84,64,33,78,55,14,59,33,73,30,84,16,53,74,18,20,95,49,49,43,30,35,79,39,79,44,8,2,1]
  },
  {
    name: "The Salt Hedge",
    type: 'Documentary',
    length: '2 min 33 s',
    about: "In the 1870s a living hedge ran for hundreds of miles across India, grown by the British to protect a tax on salt. Told with old maps, plant prints and newspapers.",
    credit: "Personal work. My part: direction and final decisions. Research and animation built with Claude and finished in After Effects, narration from elevenlabs.io. Pictures: Library of Congress, Internet Archive, Wellcome Collection. History: Roy Moxham, The Great Hedge of India. Music: Let That Sink In, Here's Where Things Get Interesting and All I Have Left Are These Photographs by Lee Rosevere, CC BY 4.0, edited.",
    big: false,
    poster: 'm/salt-poster.webp',
    loop: 'm/salt-loop.mp4',
    film: 'm/salt.mp4',
    skim: 'm/salt-skim.mp4',
    wave: [70,67,98,87,81,82,54,87,78,84,75,83,67,56,80,68,39,18,23,39,45,55,78,62,58,84,95,76,69,83,51,95,94,67,73,89,65,82,88,62,72,77,56,85,88,99,75,99,64,92,87,72,84,82,50,79,78,99,81,58,69,86,64,61,57,40,83,93,60,79,74,77,47,76,77,61,80,60,80,65,88,56,76,53,71,78,99,99,81,73,67,79,44,19,68,63,83,64,77,71,82,60,97,84,96,43,90,84,59,74,59,93,83,91,76,77,82,92,52,90,92,50,53,58,92,62,86,93,90,64,95,88,78,74,82,52,77,90,76,0]
  },
  {
    name: "39 Minutes",
    type: 'Documentary',
    length: '2 min 14 s',
    about: "In 1906 India got one standard time, and Bombay refused it. For almost 50 years the city ran on two clocks, 39 minutes apart.",
    credit: "Personal work. My part: topic choice, direction and final decisions. Research and animation built with Claude and finished in After Effects, narration from elevenlabs.io. Photographs: Library of Congress. Coastlines: Natural Earth. Music: What's Behind the Door, Thinking It Over, Knowing the Truth and I Bet You Wonder Why by Lee Rosevere, CC BY 4.0, edited.",
    big: false,
    poster: 'm/39min-poster.webp',
    loop: 'm/39min-loop.mp4',
    film: 'm/39min.mp4',
    skim: 'm/39min-skim.mp4',
    wave: [30,79,74,64,75,81,59,99,82,46,96,80,73,87,62,74,91,85,28,80,81,78,90,81,90,66,51,56,98,86,64,75,62,99,87,59,86,82,56,87,95,53,75,89,72,85,53,97,93,89,52,94,97,62,80,65,86,88,98,52,68,89,70,85,87,56,83,87,98,70,83,68,56,87,73,83,85,99,74,82,64,71,81,65,83,53,68,99,79,67,66,70,68,98,86,66,73,65,96,91,73,81,92,82,93,64,62,53,93,79,66,96,65,78,34,89,94,65,73,65,87,58,0,0,2,86,99,83,58,78,81,63,94,79,62,79,87,73,92,24]
  }
];
