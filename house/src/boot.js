// First thing that runs: unpack the stored shapes, then start the house.
import { openShapes } from './bake.js'; const txt = new URL('./gen/shapes.bin', import.meta.url).href;
performance.mark('start'); openShapes(txt).then(() => { performance.mark('unpacked'); return import('./main.js'); });
