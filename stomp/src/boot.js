// First thing that runs: unpack the stored shapes, then start.
import { openShapes } from './bake.js'; const txt = new URL('./gen/shapes.bin', import.meta.url).href;
openShapes(txt).then(() => import('./main.js'));
