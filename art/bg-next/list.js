// Painted backdrops, by area. A file named here replaces the code-drawn scenery behind that area; with no file the drawn one stays.
// back: full opaque picture (about 2560x1440, jpg or webp). mid / near: strips with a transparent sky, standing on the bottom edge (png or webp).
// Example: town: { back: ['town-back-1.webp', 'town-back-2.webp'], mid: ['town-mid-1.webp'] }
// Areas: crypt black keep larder town weald cathedral foundry depths castle lycoris
var PAINTED = {
  black: { back: ['black-back-1.webp', 'black-back-2.webp'], wall: ['black-wall-1.webp'] },
  castle: { back: ['castle-back-1.webp', 'castle-back-2.webp', 'castle-back-3.webp'], wall: ['castle-wall-1.webp'] },
  cathedral: { back: ['cathedral-back-1.webp', 'cathedral-back-2.webp', 'cathedral-back-3.webp'], wall: ['cathedral-wall-1.webp'] },
  crypt: { back: ['crypt-back-1.webp', 'crypt-back-2.webp', 'crypt-back-3.webp'], wall: ['crypt-wall-1.webp'] },
  depths: { back: ['depths-back-2.webp', 'depths-back-3.webp'], wall: ['depths-wall-1.webp'] },
  foundry: { back: ['foundry-back-1.webp', 'foundry-back-2.webp', 'foundry-back-3.webp'], wall: ['foundry-wall-1.webp'] },
  keep: { back: ['keep-back-1.webp', 'keep-back-2.webp', 'keep-back-3.webp'], wall: ['keep-wall-1.webp'] },
  larder: { back: ['larder-back-1.webp', 'larder-back-2.webp', 'larder-back-3.webp'], wall: ['larder-wall-1.webp'] },
  lycoris: { back: ['lycoris-back-1.webp', 'lycoris-back-2.webp', 'lycoris-back-3.webp'], wall: ['lycoris-wall-1.webp'] },
  town: { back: ['town-back-1.webp', 'town-back-2.webp', 'town-back-3.webp'], wall: ['town-wall-1.webp'] },
  weald: { back: ['weald-back-1.webp', 'weald-back-2.webp', 'weald-back-3.webp'], wall: ['weald-wall-1.webp'] },
};
