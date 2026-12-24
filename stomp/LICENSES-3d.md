# Licences for Giant Stomp

| What | Version | Licence | From | Used how |
|---|---|---|---|---|
| three.js | 0.188.0 (npm tarball sha256 6a831e501974e52888e996ef7f02dd6e4d964e469717f3171249a14049d8b8d9) | MIT, full text in three-LICENSE.txt | https://registry.npmjs.org/three/-/three-0.188.0.tgz (project: https://threejs.org) | shipped, bundled into stomp.js |
| meshoptimizer (simplifier) | 1.3.0 | MIT | https://github.com/zeux/meshoptimizer | build time only |
| esbuild | 0.28.2 | MIT | https://github.com/evanw/esbuild | build time only |
| Kokoro voice af_heart | the app's existing copy in audio/ | Apache-2.0, as already recorded by the app | already in the project | spoken lines, build time only |
| Letter sounds s, u, n, t, a, m, d, h | setb | made for this project (see voice-samples/README.md) | local cache | re-levelled into audio/l_*.m4a |

The giant is our own design, copied from racer/src/giant-design.js. The box physics is our own code (src/physics.js); no physics library is used.

All models, leaves, clouds, shaders, animation, music and sound effects are original and made in code. No outside pictures, models or textures.
