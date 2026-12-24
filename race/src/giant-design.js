// THE GIANT'S DESIGN. This is the only file to change when the owner's son has designed his own giant.
// Everything is in "giant units": he stands about 2 high here and is made huge in the game by `tall`.
// x = to his left (+) and right (-), y = up, z = the way he faces (+). Parts with `both: true` are made on both sides.
// After changing it: node sculpt/giant.mjs && node build.mjs    (the way he runs, waves, trips and dances comes along by itself)
export default {
  name: 'stand-in',
  tall: 7.2,                       // how tall he is in the race; the racer is about 1.5
  /* colours: red, green, blue from 0 to 1 */
  colors: { skin: [.98, .52, .10], back: [.90, .30, .10], tummy: [1.0, .88, .62], spots: [.05, .60, .62], feet: [.05, .60, .62], mouth: [.42, .04, .08], tongue: [.98, .42, .45], tooth: [1, .98, .92], ears: [.05, .60, .62], iris: [.05, .20, .12], iris2: [.30, .85, .45] },
  /* the body: balls (at, size) and limbs (from, to, thick at each end). `bone` = the part of him that moves it. `join` = how softly it melts into its neighbour */
  parts: [
    { bone: 'hips', ball: [0, .62, 0], size: [.50, .46, .46], color: 'skin', join: .14 },            // big round bottom
    { bone: 'chest', ball: [0, 1.02, .01], size: [.37, .36, .33], color: 'skin', join: .20 },
    { bone: 'head', ball: [0, 1.50, .06], size: [.37, .29, .32], color: 'skin', join: .10 },          // wide friendly head
    { bone: 'head', ball: [0, 1.41, .25], size: [.33, .17, .20], color: 'skin', join: .10 },          // soft muzzle
    { bone: 'head', ball: [.17, 1.74, .10], size: [.135, .14, .13], color: 'skin', join: .08, both: true },  // eye bumps on top
    { bone: 'ear', limb: [[.33, 1.58, .0], [.46, 1.42, -.02], [.50, 1.18, .0]], thick: [.06, .10, .11], flat: .5, color: 'ears', join: .05, both: true }, // floppy ears
    { bone: 'arm', limb: [[.30, 1.16, .02], [.52, 1.03, .06]], thick: [.105, .088], color: 'skin', join: .08, both: true },   // keep hands clear of his sides, or they stick to him
    { bone: 'hand', limb: [[.52, 1.03, .06], [.68, .87, .16]], thick: [.088, .09], color: 'skin', join: .05, both: true },
    { bone: 'hand', ball: [.71, .82, .19], size: [.115, .11, .115], color: 'skin', join: .05, both: true },
    { bone: 'hand', limb: [[.73, .78, .12], [.78, .66, .09]], thick: [.055, .050], color: 'skin', join: .03, both: true },  // three round fingers and a thumb
    { bone: 'hand', limb: [[.75, .77, .20], [.81, .64, .22]], thick: [.055, .052], color: 'skin', join: .03, both: true },
    { bone: 'hand', limb: [[.73, .78, .28], [.78, .67, .34]], thick: [.055, .050], color: 'skin', join: .03, both: true },
    { bone: 'hand', limb: [[.65, .83, .27], [.59, .78, .36]], thick: [.055, .050], color: 'skin', join: .03, both: true },
    { bone: 'leg', limb: [[.24, .52, .02], [.26, .28, .05]], thick: [.21, .165], color: 'skin', join: .10, both: true },
    { bone: 'foot', limb: [[.26, .28, .05], [.27, .12, .04]], thick: [.165, .15], color: 'skin', join: .06, both: true },
    { bone: 'foot', ball: [.28, .085, .14], size: [.175, .095, .25], color: 'feet', join: .05, both: true },   // enormous feet
    { bone: 'foot', ball: [.165, .080, .345], size: [.064, .066, .070], color: 'tummy', join: .015, both: true },  // three round toes
    { bone: 'foot', ball: [.285, .085, .390], size: [.068, .072, .074], color: 'tummy', join: .015, both: true },
    { bone: 'foot', ball: [.400, .080, .340], size: [.060, .064, .068], color: 'tummy', join: .015, both: true },
    { bone: 'tail1', limb: [[0, .50, -.30], [0, .36, -.62]], thick: [.25, .19], color: 'back', join: .14 },    // the tail he trips over
    { bone: 'tail2', limb: [[0, .36, -.62], [0, .26, -.94]], thick: [.19, .14], color: 'back', join: .06 },
    { bone: 'tail3', limb: [[0, .26, -.94], [0, .26, -1.24]], thick: [.14, .10], color: 'back', join: .05 },
    { bone: 'tail3', ball: [0, .28, -1.34], size: [.17, .17, .17], color: 'spots', join: .05 },                // a ball on the end
  ],
  tummy: { at: [0, .78, .46], size: [.33, .50, .40] },          // the pale patch in front
  /* round spots painted on: [x, y, z, how big] */
  spots: [[.34, 1.02, -.20, .09], [-.30, 1.14, -.18, .10], [.05, 1.10, -.34, .11], [.40, .72, -.26, .11], [-.40, .80, -.20, .10], [-.14, .78, -.44, .12], [.18, .60, -.46, .09], [.0, 1.76, -.16, .09], [.24, 1.60, -.20, .07], [-.24, 1.58, -.22, .08], [.12, .44, -.72, .08], [-.12, .40, -.90, .07], [.46, .55, .06, .08], [-.47, .60, .02, .08]],
  eyes: { at: [.172, 1.790, .150], r: .126 },                    // big, on top of his head
  mouth: { at: [0, 1.36], wide: .255, deep: .20, front: .20, teeth: 1 },   // painted on the front of the muzzle
};
