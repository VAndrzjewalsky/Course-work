const musicPlays = {
    "NO FEAR": 58200,
    "Break Stuff": 47100,
    "Funeral Of An Antihero": 43900,
    "Violent Nature": 39800,
    "Trigger Warning": 36500,
    "Popular Monster": 31200
};

function makeMusicAlbum(id, title, year, cover, folder, names) {
    return {
        id,
        title,
        year,
        cover,
        tracks: names.map((name, i) => ({
            id: id * 100 + i + 1,
            title: name,
            src: `src/audio/${folder}/${name}.mp3`,
            plays: musicPlays[name] ?? Math.max(1000, 30000 - i * 2500 - id * 1000)
        }))
    };
}

const musicAlbums = [
    makeMusicAlbum(1, "В начале...", 2029, "src/img/albums/album1.PNG", "album1", [
        "Battling My Demons (feat. Jeris Johnson)",
        "Boulevard Of Broken Dreams",
        "Drugs",
        "It's Over When It's Over",
        "Let Me Crawl",
        "NO FEAR",
        "Popular Monster",
        "Punch (ALL I SEE IS RED)",
        "Vain",
        "Voices In My Head",
        "ZOMBIFIED"
    ]),
    makeMusicAlbum(2, "Анонимное общество по борьбе с алкогольной зависимостью", 2030, "src/img/albums/album2.PNG", "album2", [
        "Blank",
        "Bloom",
        "Do Not Enter",
        "Final Hour",
        "Funeral Of An Antihero",
        "Into Me",
        "Last Resort - Reimagined",
        "Soft",
        "Void in Blue"
    ]),
    makeMusicAlbum(3, "DURAK", 2030, "src/img/albums/album3.png", "album3", [
        "Always",
        "Break Stuff",
        "Carnivore",
        "Click Click Boom",
        "Just Like This",
        "Rollin'",
        "They Don't Care About Us"
    ]),
    makeMusicAlbum(4, "ИДИ СЮДА!", 2031, "src/img/albums/album4.PNG", "album4", [
        "I FEEL ALIVE",
        "I'M THE DEVIL",
        "KILLING THE SURFACE",
        "LIKE YXU WXULD KNXW (AUTUMN TREES)",
        "MISS ME",
        "THIS IS MY LIFE"
    ]),
    makeMusicAlbum(5, "Промелькни перед моими глазами...", 2033, "src/img/albums/album5.PNG", "album5", [
        "Adore",
        "Black Hair Beauty",
        "Black Rose",
        "Chained To Heartache",
        "different",
        "Heart Full Of Scars",
        "Heartbroken Lullaby",
        "I Do",
        "Inside Out",
        "KILL ME",
        "Losing Control",
        "NEVER AWAKE",
        "Rise Above",
        "Soulful Serenity",
        "SPIT ME OUT",
        "Tangled",
        "Terrible",
        "Wasp"
    ]),
    makeMusicAlbum(6, "Судьба Лжеспасителя сия человечества и мира сего грешнаго", 2035, "src/img/albums/album6.PNG", "album6", [
        "APEP",
        "Evolve",
        "Ghost Of Me",
        "Guillotine IV",
        "Joseph",
        "Ronald",
        "Senescence",
        "Victim",
        "Violent Nature"
    ])
];

const musicSingles = [
    { id: 701, title: "Aeon", src: "src/audio/single/Aeon.mp3", cover: "src/img/single/song1.PNG", plays: 24800 },
    { id: 702, title: "Misanthropy", src: "src/audio/single/Misanthropy.mp3", cover: "src/img/single/song3.PNG", plays: 27300 },
    { id: 703, title: "Strange Times At The Graveyard", src: "src/audio/single/Strange Times At The Graveyard.mp3", cover: "src/img/single/song2.PNG", plays: 19600 },
    { id: 704, title: "Trigger Warning", src: "src/audio/single/Trigger Warning.mp3", cover: "src/img/single/song4.PNG", plays: musicPlays["Trigger Warning"] }
];

const musicFeatured = { trackId: 704 };

const musicLyrics = {

    "Trigger Warning": 
    `We're the land of the free, we're the home of the brave
    Freedom of speech, that's what they say
    (One) We're taking a stand
    (Two) We're making demands
    (Three) We're protecting the children
    (Four) We got blood on our hands

    (Damn) This is irrelevant
    But you keep backing that shit for the hell of it
    And you keep acting like you don't got skeletons
    Up in your closet that you don't want dwelling in (Woo, woo)
    (Damn) We're pushing the narrative
    Aren't you proud to be an American?
    (Damn) There's nowhere to run, nowhere to hide
    Bombs away, kiss it goodbye (Hey)

    Stand down or fall like the rest of them (Hey)
    We're one nation under oblivion-ion
    I don't want drama (Yeah)
    But I'm gonna say what I wanna (Yeah)
    There's nowhere to run, nowhere to hide
    Bombs away, kiss it goodbye
    Kiss it goodbye
    You might also like

    You pledge your allegiance into the unknown
    Trust in your leaders, mm, bow to the throne
    (One) Resistance is futile
    (Two) Comply if you can
    (Three) Trust in your government
    (Four) We got blood on our hands

    (Damn) This is irrelevant
    But you keep backing that shit for the hell of it
    And you keep acting like you don't got skeletons
    Up in your closet that you don't want dwelling in (Woo, woo)
    (Damn) We're pushing the narrative
    Aren't you proud to be an American?
    (Damn) There's nowhere to run, nowhere to hide
    Bombs away, kiss it goodbye (Hey)

    Stand down or fall like the rest of them (Hey)
    We're one nation under oblivion-ion
    I don't want drama (Yeah)
    But I'm gonna say what I wanna (Yeah)
    There's nowhere to run, nowhere to hide
    Bombs away, kiss it goodbye`,

    "NO FEAR":
    `Nowadays people are too afraid
    'Cause saying what's on your mind's like steppin' on a landmine
    Nowadays people have gotten worse
    I'm thinkin' we need to purge 'cause the world's in a decline
    Obsessed, everybody is stressed
    Everybody's a slave, everybody's oppressed
    Like nowadays people are too afraid
    Of saying what's on your mind 'cause the world's in a flatline

    Yeah, they wanna call me a nuisance
    Just becausе I'm not afraid of givin' my two cents, it's stupid
    They try to tell mе I'm ruthless
    'Cause I respond back to all the rudeness you spit, it's abusive
    I never claimed to be a rapper, you did
    I never woke up and chose violence, it's useless
    Homie, if the shoe fits, then prove it
    You do a lot of talkin', but you're not gonna do shit
    My fuse lit, you just made my shit to-do list
    When you push me past the point of no return, I'm ruthless
    Like, "Ooh, shit," I'm the Exorcist of music
    'Cause I got so many fuckin' heads spinnin', it's stupid
    Like who's this? Bitch, I'm the one you excluded
    You wanna talk about equality, but I'm not included
    I think it's funny and ironic, and it's pretty amusin'
    You proved my whole point by this chorus I'm doin', it's like
    
    Nowadays people are too afraid
    'Cause saying what's on your mind's like steppin' on a landmine
    Nowadays people have gotten worse
    I'm thinkin' we need to purge 'cause the world's in a decline
    Obsessed, everybody is stressed
    Everybody's a slave, everybody's oppressed
    Like nowadays people are too afraid
    Of saying what's on your mind 'cause the world's in a flatline

    And while we're on the subject of this
    I got a couple things I wanna get off of my chest
    I don't mind when a band sees another success and gets inspired
    It's the copyin' I cannot respect
    And you can go to my label, my director, my producer
    But you'll never get that magic at the level I do it
    You motherfuckers keep on actin' like I never influenced an entire generation
    I'm the antithesis to it
    You went from rock to rap, but I did that first
    You went from rap back to rock 'cause the rap didn't work, that's worse
    You're actin' like you never heard of me, homie
    But everybody that I know truly knows you're baloney
    And people throwin' accusations at me, knowin' it's phony
    Just to get a reaction out me 'cause they're bored and they're lonely
    If only I could've told what I know, bein' forty
    To the younger me, then this would've been a different story, because

    Nowadays people are too afraid
    'Cause saying what's on your mind's like steppin' on a landmine
    Nowadays people have gotten worse
    I'm thinkin' we need to purge 'cause the world's in a decline
    Obsessed, everybody is stressed
    Everybody's a slave, everybody's oppressed
    Like nowadays people are too afraid
    Of saying what's on your mind 'cause the world's in a flatline

    Suicidal thoughts got you tyin' knots
    Got my rivals in denial 'til their fuckin' vitals stop
    There ain't a single person on this fuckin' planet that can top
    What I'm doin' with this music, I'm just waitin' for the drop, like
    I, I'm just waitin' for that drop
    Well, I wish a motherfucker would tell me when to stop
    My tunnel vision's got me feelin' like I'm in a prison
    Walls are closin' in on me and I'm sick and tired of livin' in it
    Ha, but every minute that I'm living's like a mission
    I'll admit it, but I'm grateful for that shit I'm given
    Ha, 'cause it turned me to a monster
    I just keep on getting stronger, I'm not waiting any longer
    Either conquer every genre like I'm Genghis Khan or chop you like a helicopter
    Into sixty pieces like I'm Jeffrey Dahmer

    I'm goin' insane
    There's somethin' that's wrong with my brain (Brain; N-N-NetuH; no)
    I'm colder than a frozen lake (Damn)
    Death is a heartbeat away
    Don't take advice from that motherfuckin' antichrist
    Back down, you don't wanna see the show (Show)
    Bloodbath 'cause you reapin' what you sow (Sow)
    Think you know me, I promise you don't (No, no)
    Step up, motherfucker, let's go (Ha, ha; woo)
    And I know that you don't want the smoke (Ghost)
    Fuck around, end up a ghost (Ghost)
    Thinking you know me, you don't (Don't)
    Fuck out my face and you won't (Won't)`
};