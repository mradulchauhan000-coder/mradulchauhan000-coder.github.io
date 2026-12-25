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
  // leave empty to show only LinkedIn. To add it, write it in two parts so spam bots can't copy it:
  // ['yourname', 'gmail.com'].join(String.fromCharCode(64))
  email:    '',
  linkedin: 'https://www.linkedin.com/in/mradul-chauhan-779730326',
  behance:  '',      // add the link when your page has projects on it
  resume:   ''       // for example  m/Mradul_Chauhan_Resume.pdf
};

window.PROJECTS = [
  {
    name: 'Gist',
    type: 'Product film',
    length: '1 min',
    about: 'A 60-second launch film for an app that finds the part of a long voice note that needs you. The voice note becomes the film: its bars turn into a sea, a dance floor, a runway and a city.',
    credit: 'Personal work, the app is made up. My part: concept choice, story and visual direction, final decisions. Animation in code with Claude, 3D pictures from Gemini and Blender, voice from ElevenLabs. Music: Pop Track 03 by Lily J, Mixkit.',
    big: true,
    poster: 'm/gist-poster.webp',
    loop: 'm/gist-loop.mp4',
    wave: [1,15,23,96,91,80,64,35,31,61,97,69,29,28,17,91,64,36,78,66,96,61,46,54,68,92,47,55,70,73,77,57,45,49,77,72,27,67,44,10,67,96,76,53,50,50,92,92,52,60,46,33,55,99,80,52,52,37,78,63,49,44,69,79,51,40,96,48,83,52,33,38,39,37,96,98,55,52,45,70,80,64,31,36,99,65,45,44,99,93,68,59,36,84,57,78,40,40,84,73,66,88,48,88,71,64,61,40,45,75,88,99,53,90,94,31,45,35,99,90,64,48,43,94,88,33,97,62,51,45,57,48,42,45,61,35,82,64,58,36,44,34,16,5,1,0,0,0,0,0],
    compare: {
      title: 'From flat to 3D',
      text: 'In the first version everything was drawn with flat bars. The dog, the drum and the plane did not feel real, so I had them remade as 3D objects.',
      video: 'm/compare.mp4', still: 'm/compare.webp', left: 'First version', right: 'Final'
    }
  },
  {
    name: 'UPI Autopay',
    type: 'Product film',
    length: '1 min 5 s',
    about: 'A film about the monthly payments you forgot you agreed to, and how to stop them.',
    credit: 'Personal work, not made for any bank or payment app. My part: story and visual direction, final decisions. Animation in code with Claude, voice from ElevenLabs. Music: Close Up by Michael Ramir C., Mixkit.',
    big: true,
    poster: 'm/upi-poster.webp',
    loop: 'm/upi-loop.mp4',
    wave: [8,14,93,97,99,83,60,69,86,19,74,57,42,74,34,88,97,82,66,40,79,87,39,75,79,93,47,90,62,92,61,52,93,69,66,84,58,85,94,80,55,84,94,54,88,53,39,74,99,39,71,57,50,99,73,76,62,66,81,60,65,69,53,78,89,76,56,54,99,78,55,91,67,63,29,79,88,75,40,89,64,35,98,95,72,71,74,76,99,27,90,85,89,79,41,72,75,28,82,61,88,74,45,80,90,74,58,85,64,60,85,49,90,85,47,69,76,87,74,56,79,74,68,41,69,77,85,62,39,72,85,53,50,84,59,68,59,63,68,76,56,8,6,2,1,0,0,0,0,0]
  }
];
