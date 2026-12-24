// Starts this part: reads its 3D models side by side, then runs its code. Written by joined/build.mjs.
JOIN.start({
  main: 'src/main.js',
  models: [
   "src/gen/bunny.json",
   "../shared/models/tree.json",
   "../shared/models/rock.json",
   "../shared/models/mush.json",
   "../shared/models/duck.json",
   "../shared/models/rexie.json",
   "src/gen/lady.json",
   "src/gen/ely.json",
   "../shared/models/pup.json"
  ],
});
