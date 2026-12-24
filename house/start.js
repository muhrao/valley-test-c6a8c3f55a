// Starts this part: reads its 3D models side by side, then runs its code. Written by joined/build.mjs.
JOIN.start({
  main: 'src/boot.js',
  models: [
   "../shared/models/tree.json",
   "../shared/models/rock.json",
   "../shared/models/mush.json",
   "../shared/models/bunny.json",
   "../shared/models/duck.json",
   "src/gen/head.json",
   "src/gen/body.json",
   "../shared/models/unicorn.json",
   "src/gen/rexie.json"
  ],
});
