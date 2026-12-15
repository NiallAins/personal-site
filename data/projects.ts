import {tTopicData, ePageTag } from "../scripts/types";

export const PROJECT_DATA: tTopicData[] = [
    {
        "title": "Music / Sound",
        "projects": [
            {
                "title": "TinyTone",
                "year": 2025,
                "desc": [
                    "TinyTone is a web app and small library built on JavaScript's Web Audio API. The app allows you to create audio tones by combining textures, envelopes, and effects &#x2014; then export them to use in your projects along with a library to control them.",
                    "I created TinyTone to have a dynamic audio library that I could use to create effects for other projects, as well as an excuse to dive into modular synths and audio production.",
                    "The app has a complex node-and-plug interface implemented in HTML Canvas, as well as several custom input components used across each effects module."
                ],
                "linkLive": "https://niallains.github.io/tinytone",
                "linkCode": "https://github.com/niallains/tinytone",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas,
                    ePageTag.WebAudio
                ],
                "appbar": {
                    "minimal": true,
                    "color": "#24242e",
                    "hideAbout": true
                }
            },
            {
                "title": "Every Chord",
                "year": 2023,
                "desc": [
                    "Every Chord is an app for exploring musical chords and chord voicings. Chords can either be generated from a scale, or input directly &#x2014; a heuristics algorithm will then find the best fingerings available based on the instrument and tuning provided.",
                    "Chord sheets can then be generated, saved, and printed off.",
                    "This project slowly evolved from several other algorithms and visualisations I had created while learning about chords and harmony. I was also able to use my project <b><i>TinyTone</i></b> to create WebAudio playback sounds. The codebase remains a Frankenstein mash up of these pieces, but stumbles along for now."
                ],
                "linkLive": "https://niallains.github.io/every-chord",
                "linkCode": "https://github.com/NiallAins/every-chord",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.WebAudio
                ],
                "appbar": {
                    "light": true,
                    "minimal": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Clever Keys",
                "year": 2021,
                "desc": [
                    "Clever Keys is an interactive education website, created to accompany the Clever Keys children's music books.",
                    "I created the design of this site to match the design of the books &#x2014; as designed by their author Kayleigh Hennessy.",
                    "The site is made using VueJs, with PHP in the backend. The site has an integrated Stripe storefront, animations based on pages from the book, and an interactive piano to play along with lessons."
                ],
                "linkLive": "https://niallains.github.io/cleverkeys-demo/dist",
                "linkCode": "https://github.com/NiallAins/cleverkeys-demo",
                "tags": [
                    ePageTag.VueJs,
                    ePageTag.StripeAPI,
                    ePageTag.PHP
                ],
                "appbar": {
                    "color": "#222222"
                }
            },
            {
                "title": "TinWhistler",
                "year": 2023,
                "desc": [
                    "TinWhistler translates standard ABC music notation into whistle and flute specific notation.",
                    "I designed this app to help both beginner music students, and music teachers.",
                    "The app can translate any tune notated in the ABC format and transpose for any key of whistle or flute."
                ],
                "linkLive": "https://niallains.github.io/tin-whistler",
                "linkCode": "https://github.com/NiallAins/tin-whistler",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "minimal": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Musical scale generator",
                "year": 2025,
                "desc": [
                    "I created Musical Scale Generator as a visual explaination for how musical scales are derived. The app allows you to change the initial parameters of the standard western scale to show how this creates new scales.",
                    "This app has a playable piano which changes layout to match the scales you create."
                ],
                "linkLive": "https://niallains.github.io/generate-scales",
                "linkCode": "https://github.com/NiallAins/generate-scales",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas,
                    ePageTag.WebAudio
                ],
                "appbar": {
                    "light": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "The Gibberish Poet",
                "year": 2025,
                "desc": [
                    "A Gibberish poet writes poems in Gibberish... or are they?",
                    "I created this as an experiment with randomness and Zipfian distribution. The app generates random words but in a cadence and distribution that matches natural language, giving the illusion that they are understandable if you were to just study them long enough. You can read each poem aloud to feel rhythim and punctuation devoid of any literal meaning.",
                    "Each poem is generated with a seed that can be used to recreate or share."
                ],
                "linkLive": "https://niallains.github.io/gibberish-poet",
                "linkCode": "https://github.com/NiallAins/gibberish-poet",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "hideClose": true,
                    "minimal": true,
                    "bgColor": "#ffffff"
                }
            }
        ]
    },
    {
        "title": "Design / Colour",
        "projects": [
            {
                "title": "Johnny Cigarette",
                "year": 2022,
                "desc": [
                    "JohnnyCigarette.ie is a portfolio website made for the Irish animator known as Johnny Cigarette.",
                    "I used a minimalistic design for this project, keeping the focus on the work being showcased.",
                    "The project is built using VueJs with content pulled from a JSON file updated by the artist. I created a video component which can generate YouTube or Vimeo players when URLs are detected."
                ],
                "linkLive": "https://johnnycigarette.ie",
                "linkCode": "https://github.com/NiallAins/Johnny-Cigarette",
                "tags": [
                    ePageTag.VueJs
                ],
                "appbar": {
                    "light": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Tiny Painter",
                "year": 2019,
                "desc": [
                    "Tiny Painter is a tiny app for tiny paintings.",
                    "I created this project as part of a coding challenge to &quot;Create an app no larger than 100px &times; 50px&quot;",
                    "You can change colours and brush sizes, and save, copy, and download your masterpieces."
                ],
                "linkLive": "https://niallains.github.io/tiny-painter",
                "linkCode": "https://github.com/NiallAins/tiny-painter",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas
                ],
                "appbar": {
                    "color": "#c2e0dc",
                    "light": true,
                    "hideClose": true
                }
            },
            {
                "title": "Tartan Generator",
                "year": 2022,
                "desc": [
                    "My Tartan Generator generates genuine tartan cloth patterns from CSS backgrounds",
                    "A string can be used as a random number seed, creating a unique tartan for any name.",
                    "Created for St. Andrew's day."
                ],
                "linkLive": "https://niallains.github.io/tartan-generator",
                "linkCode": "https://github.com/NiallAins/tartan-generator",
                "tags": [
                    ePageTag.Javascipt
                ]
            },
            {
                "title": "Name This Colour",
                "year": 2019,
                "desc": [
                    "Name This Colour is a visualisation of the RGB colour space, showing a point for each of 1,500 named colours.",
                    "Search for an RGB, HEX, or colour name within the cube and then find its closest matching colours.",
                    "Based on a database of 1,500 specific colour names scraped from the internet."
                ],
                "linkLive": "https://niallains.github.io/NameThisColour",
                "linkCode": "https://github.com/NiallAins/NameThisColour",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas
                ],
                "appbar": {
                    "light": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Camera Colour Picker",
                "year": 2021,
                "desc": [
                    "Find the colour name for whatever object your camera ia pointing, or get the colour palette of a whole scene.",
                    "Based on a database of 1,500 specific colour names scraped from the internet."
                ],
                "linkLive": "https://campalette.niallains.github.io/",
                "linkCode": "https://github.com/NiallAins/camera-color-picker",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas,
                    ePageTag.CameraAPI,
                    ePageTag.ProgWebApp
                ],
                "externalLink": true,
                "appbar": {
                    "color": "#111111",
                    "minimal": true,
                    "hideAbout": true,
                    "hideClose": true
                }
            },
            {
                "title": "NiallDesign.Dev",
                "year": 2026,
                "desc": [
                    "This website &#x2014; right here!",
                    "As a showcase for my digital projects, I based the design on an idea of a small world built of large pixels. The bulky pixels are contrasted with fluid animations giving some life to the otherwise inanimate blocks.",
                    "The visuals are built with HTML Canvas, running a repurposed isometric engine I had created for a previous project. Other animations are achieved using a mixture of JavaScript and SCSS transitions. Bash scripts are used to keep design variables in-sync across Canvas, Typescript, and SCSS files &#x2014; as well as to simplify development and deployment."
                ],
                "linkCode": "https://github.com/NiallAins/personal-site",
                "tags": [
                    ePageTag.Typescript,
                    ePageTag.Canvas,
                    ePageTag.NodeJS,
                    ePageTag.Bash,
                    ePageTag.UmamiAPI
                ]
            }
        ]
    },
    {
        "title": "Charts",
        "projects": [
            {
                "title": "Every World Cup Performance",
                "year": 2026,
                "desc": [
                    "I created this chart during the 2026 FIFA World Cup to show the world cup journeys of every nation &#x2014; from qualifiers to finals.",
                    "This chart is one of several I have made which attempt to display large amounts of dense information in some sort of interesting way.",
                    "One aspect I wanted to highlight with this chart were the journeys of nations that have never made it to a finals."
                ],
                "linkLive": "https://niallains.github.io/every-world-cup",
                "linkCode": "https://github.com/NiallAins/every-world-cup",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "color": "#111111"
                }
            },
            {
                "title": "Carnegie Hall Chart",
                "year": 2026,
                "desc": [
                    "The Carnegie Hall chart was created in 1941 by E.J. Quimby. As the original only exists online in very low quality, hard to read images &#x2014; I decided to recreate it in vector form.",
                    "I kept the original layout of the chart, while adding some additional information and redesigning elements to improve readability. As it is built with HTML, values can be copied directly from the chart.",
                    "The chart can also be printed out as an A2 wall chart or downloaded as a PNG."
                ],
                "linkLive": "https://niallains.github.io/carnegie-hall-chart",
                "linkCode": "https://github.com/NiallAins/carnegie-hall-chart",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Chart your Strava",
                "year": 2023,
                "desc": [
                    "A collection of some data visualisation experiments based on data from the Strava API.",
                    "After logging about 1,000 runs, swims, and cycles on the app I wanted to create some kind of visualisation that could sum up of the years of training.",
                    "My best attempts are included here &#x2014; with the option to load data in from your own Strava profile."
                ],
                "linkLive": "https://niallains.github.io/chart-your-strava",
                "linkCode": "https://github.com/NiallAins/chart-your-strava",
                "tags": [
                    ePageTag.Typescript,
                    ePageTag.Canvas,
                    ePageTag.StravaAPI
                ],
                "appbar": {
                    "color": "#000000",
                    "hideClose": true
                }
            },
            {
                "title": "English Football Chart",
                "year": 2024,
                "desc": [
                    "This chart shows the movement of all 172 clubs who have taken part in the 5 national English football leagues, since the establishment of the Premier League in 1992.",
                    "Clubs are coloured according to their initial ranking to show how this has shuffled throughout the years. Any club can be highlighted to show its path more clearly.",
                    "This chart is one of several I have made which attempt to display large amounts of dense information in some sort of interesting way. This entry is definitely one of the more maximalist."
                ],
                "linkLive": "https://niallains.github.io/english-club-football-chart",
                "linkCode": "https://github.com/NiallAins/english-club-football-chart",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas
                ],
                "appbar": {
                    "color": "#222222",
                    "hideClose": true
                }
            },
            {
                "title": "Voting Charts",
                "year": 2024,
                "desc": [
                    "I created these charts during the 2024 Irish MEP elections, with the goal of visualising how the Single Transferable Voting system works in Ireland",
                    "The charts display each candidate, along with their approximate political alignment &#x2014; then shows how the votes of each eliminated candidate are distributed."
                ],
                "linkLive": "https://niallains.github.io/mep-election-charts",
                "linkCode": "https://github.com/NiallAins/mep-election-charts",
                "tags": [
                    ePageTag.Canvas,
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "color": "#000000",
                    "hideClose": true
                }
            }
        ]
    },
    {
        "title": "Games",
        "projects": [
            {
                "title": "Buck N Sons",
                "year": 2016,
                "desc": [
                    "Buck N Sons is a retro-style arcade game created for the band Buck N Sons to be released alongside their first album.",
                    "The visual style of the game is based on the music video for their track Pancake Paradise, which also supplies the soundtrack.",
                    "This was my first project after graduating. I created the game engine from scratch, as well as drawing all the pixel art assets, and then worked with the band to record voices and sound effects. I was finally able to showcase the game for the first time at the album launch party in Dublin."
                ],
                "linkLive": "https://niallains.github.io/BuckNSons",
                "linkCode": "https://github.com/NiallAins/BuckNSons",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas,
                    ePageTag.WebAudio
                ],
                "appbar": {
                    "color": "#111111",
                    "hideAbout": true,
                    "hideClose": true,
                    "minimal": true
                }
            },
            {
                "title": "Mage Hand",
                "year": 2019,
                "desc": [
                    "Mage Hand is a Dungeons & Dragons character app that can track your equipment, stats, and character details. The app uses the DnD5e API to pull data for every weapon and object in the game, as well as supporting custom objects.",
                    "The app is built with VueJs and is designed to be downloaded as a local webapp. It supports local storage and data caching to allow offline usage."
                ],
                "linkLive": "https://magehand.nialldesign.dev",
                "linkCode": "https://github.com/NiallAins/MageHand",
                "externalLink": true,
                "tags": [
                    ePageTag.VueJs,
                    ePageTag.ProgWebApp
                ],
                "appbar": {
                    "color": "#111111",
                    "minimal": true
                }
            },
            {
                "title": "CrossCreator",
                "year": 2019,
                "desc": [
                    "An app to create and share crosswords.",
                    "CrossCreator is integration with external tools that help with writing clues, and finding words to fill out your grid.",
                    "Full crosswords can be encoded in a URL so that puzzles can be shared or printed out."
                ],
                "linkLive": "https://niallains.github.io/CrossCreator",
                "linkCode": "https://github.com/NiallAins/CrossCreator",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "minimal": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Snooker Score UI",
                "year": 2026,
                "desc": [
                    "My dream job would be to create television score tracking UIs for live sport broadcasts.",
                    "To manifest this reality, I created this snooker scoring UI while watching the World Snooker Championships.",
                    "This UI attempts to communicate the most captivating aspect of snooker &#x2014; the race to, and the manipulation of, the elusive line of <b><i>Snookers Required</i></b>."
                ],
                "linkLive": "https://niallains.github.io/snooker-score-ui",
                "linkCode": "https://github.com/NiallAins/snooker-score-ui",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "hideClose": true,
                    "bgColor": "#ffffff"
                }
            }
            // {
            //     "title": "Agent RegX",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // },
            // {
            //     "title": "Marathon: The Game",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // }
        ]
    },
    {
        "title": "Maths / Space",
        "projects": [
            {
                "title": "Running Pace Calculator",
                "year": 2020,
                "desc": [
                    "An app for calculating running distances, times, and paces &#x2014; in both metric and miles.",
                    "I built this for my own use, as every other pace calculator on the internet is shite.",
                    "The app is designed to have maximum functionality, with minimum bulk, and can be installed as a mobile app."
                ],
                "linkLive": "https://pacer.nialldesign.dev/",
                "linkCode": "https://github.com/NiallAins/running-pace-calculator",
                "externalLink": true,
                "tags": [
                    ePageTag.Typescript,
                    ePageTag.ProgWebApp
                ],
                "appbar": {
                    "color": "#ea762d",
                    "minimal": true,
                    "light": true,
                    "hideClose": true,
                    "hideAbout": true
                }
            },
            {
                "title": "One Googol Animated",
                "year": 2025,
                "desc": [
                    "An interactive animation of stacking blocks &#x2014; from 1 to 10<sup>100</sup>.",
                    "This app contains possibly the largest ranged slider input on the internet, allowing you to smoothly slide between 100 orders of magnitude.",
                    "This project led in to my next &#x2014; <b><i>The Big Number Namer</i></b>."
                ],
                "linkLive": "https://niallains.github.io/one-googol-animated",
                "linkCode": "https://github.com/NiallAins/one-googol-animated",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas
                ],
                "appbar": {
                    "light": true,
                    "hideClose": true,
                    "minimal": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "The Big Number Namer",
                "year": 2025,
                "desc": [
                    "Have a big number? Need to name it? Oh boy, are you in luck.",
                    "This app will generate the correct mathematical name for every number from 0&nbsp; (<em>Zero</em>) to 12,345&times; 10<sup>67,890</sup>&nbsp; (<em>one sepnonagintiquinticenti-duovigintimilillion, two hundred and thirty four sexnonagintiquinticenti-duovigintimilillion, five hundred quinnonagintiquinticenti-duovigintimilillion googol</em>)... and beyond."
                ],
                "linkLive": "https://niallains.github.io/big-number-namer",
                "linkCode": "https://github.com/NiallAins/big-number-namer",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "hideClose": true,
                    "minimal": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Daylight Cycles Animated",
                "year": 2021,
                "desc": [
                    "Daylight Cycles is an interactive animation demonstrating the astronomy and geometry behind changing daylight hours.",
                    "Made on the solstice with HTML Canvas."
                ],
                "linkLive": "https://niallains.github.io/daylight-cycles-animated",
                "linkCode": "https://github.com/NiallAins/daylight-cycles-animated",
                "tags": [
                    ePageTag.Canvas,
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "color": "#111111",
                    "hideClose": true,
                    "minimal": true
                }
            },
            {
                "title": "How Tides Work",
                "year": 2020,
                "desc": [
                    "This interactive animation shows how the sun, the earth, and the moon interact to moves the tides throughout the year.",
                    "The animation is based on real data from Irish tides for the year 2020."
                ],
                "linkLive": "https://niallains.github.io/how-tides-work",
                "linkCode": "https://github.com/NiallAins/how-tides-work",
                "tags": [
                    ePageTag.Canvas,
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "color": "#333333",
                    "hideClose": true
                }
            },
            {
                "title": "The Universal Unit Converter",
                "year": 2025,
                "desc": [
                    "100 litres is equal to one cubic meter &#x2014; but how many litres are in an A4 sheet of paper, or a fortnight? The Universal Unit Converter attempts to answer these age old questions, with the ability to convert between almost 500 unit types.",
                    "Built as the frontend to a large spreadsheet of interesting units I had been curating, this app allowed me to finally I start introducing terms such as Gigadessertspoons and Megafoolscap into casual conversation."
                ],
                "linkLive": "https://niallains.github.io/universal-unit-converter",
                "linkCode": "https://github.com/NiallAins/universal-unit-converter",
                "tags": [
                    ePageTag.Typescript
                ],
                "appbar": {
                    "minimal": true
                }
            },
            {
                "title": "PaperWon",
                "year": 2020,
                "desc": [
                    "PaperWon was a proof of concept site I created to explore tools and resources for helping Irish maths students.",
                    "I created this project at the height of the pandemic, when schools were turning to online learning. I wanted to create resources targeted at visual and tactile learners, communicating abstract ideas though animation and interactivity.",
                    "The site and its component are built with VueJs, and sources data and questions from real state examination papers and curricula."
                ],
                "linkLive": "https://niallains.github.io/PaperWon/dist",
                "linkCode": "https://github.com/niallAins/PaperWon/tree/master",
                "tags": [
                    ePageTag.VueJs,
                    ePageTag.Canvas
                ],
                "appbar": {
                    "light": true,
                    "bgColor": "#ffffff"
                }
            }
            // {
            //     "title": "Every Body in the Solar System",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // },
            // {
            //     "title": "Venn Diagram Generator",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // },
            // {
            //     "title": "Run Plan Generator",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // }
        ]
    },
    {
        "title": "Dev",
        "projects": [
            {
                "title": "Text Wrap Sandbox",
                "year": 2020,
                "desc": [
                    "There are many, many properties in CSS that can be used to control how text flows, wraps, and overflows.",
                    "I made this small app as a sandbox to help solve particularly annoying use cases."
                ],
                "linkLive": "https://niallains.github.io/text-wrap-sandbox",
                "linkCode": "https://github.com/NiallAins/text-wrap-sandbox",
                "tags": [
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "hideClose": true
                }
            },
            {
                "title": "Colour Space Compare",
                "year": 2024,
                "desc": [
                    "Every colour exists in a 3D space &#x2014; and so many gamuts to choose from!",
                    "I decided to make this small app after the introduction of the CSS color() function, and its updated support for HD, printing, and non-sRGB spaces.",
                    "The app allows you to select four colour spaces, visualised as 3D cubes, and then move around in one to see the relative movements across the others."
                ],
                "linkLive": "https://niallains.github.io/color-space-compare",
                "linkCode": "https://github.com/NiallAins/color-space-compare",
                "tags": [
                    ePageTag.Canvas,
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "hideClose": true,
                    "bgColor": "#ffffff"
                }
            },
            {
                "title": "Z-Buffer Visualised",
                "year": 2025,
                "desc": [
                    "An interactive visualisation of how a 3D z-buffering algorithm works.",
                    "When a triangle is rendered in 3D space, the z-position of each pixel needs to be calculated. I created this visualisation when learning about 3D graphics and building my own 3D rendering engine from first principles."
                ],
                "linkLive": "https://niallains.github.io/z-buffer-visualised",
                "linkCode": "https://github.com/NiallAins/z-buffer-visualised",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas
                ],
                "appbar": {
                    "color": "#111",
                    "hideClose": true
                }
            },
            {
                "title": "Region Caching Visualised",
                "year": 2025,
                "desc": [
                    "An interactive visualisation of how a view region caching algorithm works.",
                    "Region caching can preload background images, or game levels, based on the current view position.",
                    "I created this visualisation when trying to implement my own algorithm for another project."
                ],
                "linkLive": "https://niallains.github.io/view-region-caching",
                "linkCode": "https://github.com/NiallAins/view-region-caching",
                "tags": [
                    ePageTag.Javascipt,
                    ePageTag.Canvas
                ],
                "appbar": {
                    "color": "#111",
                    "hideClose": true
                }
            },
            {
                "title": "Angle Calcs Visualised",
                "year": 2024,
                "desc": [
                    "A small visualisation of how angles are measured.",
                    "I have been stuck on so many projects when it comes to measuring relative angles between lines. So I created a function which calculates every available angle between two given lines &#x2014; and this tool helps you understand which one you are actually looking for."
                ],
                "linkLive": "https://niallains.github.io/angle-functions-visualised",
                "linkCode": "https://github.com/NiallAins/angle-functions-visualised",
                "tags": [
                    ePageTag.Canvas,
                    ePageTag.Javascipt
                ],
                "appbar": {
                    "light": true,
                    "hideClose": true,
                    "bgColor": "#ffffff"
                }
            }
            // {
            //     "title": "Extended SASS Themes",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // },
            // {
            //     "title": "Gridiron",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // },
            // {
            //     "title": "Extended Range Inputs",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // },
            // {
            //     "title": "Colour Library",
            //     "year": 0,
            //     "desc": [
            //         ""
            //     ],
            //     "linkLive": "https://niallains.github.io/",
            //     "linkCode": "https://github.com/NiallAins/",
            //     "tags": []
            // }
        ]
    }
];