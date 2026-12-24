# Marrowdeep

A 3D action roguelike that runs in the browser and installs like an app. Pick one of four heroes, fight down through ten chambers of skeletons, choose upgrades and doors along the way, and beat two bosses.

## Play

Open the site on your phone. On iPhone, tap Share, then Add to Home Screen, and it opens full screen. After the first load it also works offline.

- **Phone:** drag on the left to move, hold the big button to attack, drag it to aim. You can move and resize every button in Settings.
- **Keyboard:** WASD to move, left click to attack, Space to dash, E for your skill, Q for your ultimate.
- **Controller:** also works.

## Run it on your computer

There is nothing to build. Start any simple web server in this folder and open the address it gives you:

```
python3 -m http.server 8000
```

## Where things are

- `js/data.js` has the numbers: heroes, enemies, upgrades and room layouts. Start here to change the balance.
- `js/game.js` is the fighting, enemies, bosses and rewards.
- `js/room.js` builds each chamber.
- `js/fx.js` and `js/audio.js` are effects and sound.
- `js/ui.js` is the menus and controls.
- `sw.js` keeps the offline copy. **Change the version at the top every time you update the site**, or players keep the old one.

## Credits

- Characters, skeletons and dungeon: KayKit by Kay Lousberg (CC0)
- Particles and most sounds: Kenney (CC0)
- Icons: Lorc, Delapouite and others, game-icons.net (CC BY 3.0)
- Fonts: Grenze and Grenze Gotisch (SIL Open Font License)
- 3D engine: three.js (MIT)
- Music and spell sounds were made for this game
