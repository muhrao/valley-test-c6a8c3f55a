// What is on the track. One file each.
import { course } from './course.js'; import { giant } from './giant.js'; import { letters } from './letters.js'; import { podium } from './podium.js'; import { ride } from './ride.js';
export const parts = G => [course(G), giant(G), letters(G), podium(G), ride(G)];
