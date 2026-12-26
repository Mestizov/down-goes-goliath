// What Oathless's cards do for each other, in words: the same tables as nightbonds.js, which explains them. src/sim/nightbonds.js reads both
export const USES = {giveitback: ['devour', '{u} deals more damage after each hit the sword Devours, and you get more Devours from {m}.']};
export const FEEDS = {devour: ['scraps', 'stillhungry', 'twomouths', 'starving'], rush: ['headstart', 'nomercy', 'keeprunning', 'neverstop'], wolf: ['theycome', 'huntingparty']};
export const RIDES = {devour: ['answer', 'cutbothways', 'secondhelping', 'headstart', 'theycome', 'goodmeal', 'bigbite'], rush: ['thickfur', 'stillhungry', 'twinshadow', 'huntingparty', 'runningstart', 'heavypaws', 'runover'], wolf: []};
export const STEPS = {devour: 'Devours', rush: 'time to Rush', wolf: 'wolves'};
export const LIVES = {answer: ['cut'], scraps: ['cut'], nomercy: ['cut'], twinshadow: ['cut'], huntingparty: ['cut'], runningstart: ['cut'], cutbothways: ['devour'], secondhelping: ['cut'], headstart: ['devour'], thickfur: ['rush'], theycome: ['devour'], stillhungry: ['rush']};
