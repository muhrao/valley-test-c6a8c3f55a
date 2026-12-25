// IT IS SNOWING CAT (SEASON-1.md, adventure 4): the script.
// Check: node test/check_adv.mjs cat   and   node test/props.mjs cat
// New here: catch = move a cup under the falling snow. trim = rub the fluff off the cat: his own haircut, and the cat keeps it. hats = bring a hat to each friend.
// Left out of SEASON-1 for now: nine hats and ten heads (here three and four), drawing one more hat, and the real snowflake to zoom into.
export default { id: 'cat', week: 4, book: 4, title: 'It is snowing cat', bookLine: 'c_book', before: { cat: 'none' }, after: { cat: 'none' }, models: ['catbody', 'cathead', 'pig', 'fish'], rexie: [-1.95, 2.3],
  shots: { field: [[1.0, 3.1, 11.4], [.45, 1.85, -.2], [.6, 3.7, 15.6], [.35, 2.5, -.2]], sky: [[1.0, 2.5, 11.6], [.55, 3.7, -.8], [.6, 3.1, 15.8], [.45, 4.0, -.8]], shop: [[.25, 2.4, 9.6], [-.15, 1.45, .8], [.1, 3.1, 13.2], [-.15, 1.9, .8]] },
  plays: [[
    /* the first time: hairy snow, two cups, a cloud with whiskers, and the haircut */
    { id: 'snow', shot: 'field', set: { cat: 'cloud', snow: true }, steps: [['wait', 1.4], ['rexie', 'gasp'], ['say', 'r_c_snow'], ['do', 'tongue'], ['wait', 1.2], ['say', 'r_c_hairy'], ['wait', .6]] },
    { id: 'cup', shot: 'field', set: { cat: 'cloud', snow: true }, steps: [['say', 'r_c_cup'], ['word', 'cup', 'all'], ['do', 'cups'], ['hand', 'catch', 'c_catch'], ['wait', .8], ['do', 'purr'], ['rexie', 'gasp'], ['wait', .8], ['say', 'c_purr'], ['wait', .4]] },
    { id: 'hot', shot: 'field', set: { cat: 'cloud', snow: true, cups: 'full' }, steps: [['say', 'r_c_hot'], ['word', 'hot', 'all'], ['do', 'hot'], ['wait', 1.4], ['say', 'c_melt'], ['do', 'purr'], ['rexie', 'giggle'], ['wait', 1.2]] },
    { id: 'cat', shot: 'sky', set: { cat: 'cloud', snow: true, cups: 'melted' }, steps: [['look', 'cloud'], ['say', 'r_c_up'], ['word', 'cat', 'all'], ['do', 'whiskers'], ['wait', 1.4], ['do', 'meow'], ['wait', .8], ['say', 'c_note'], ['do', 'down'], ['wait', .6]] },
    { id: 'cut', shot: 'shop', set: { cat: 'fluffy' }, steps: [['line', 'The cat is hot.', ['h_the', 'c_cat', 'v_is', 'c_hot'], 'c_s1'], ['do', 'pant'], ['say', 'r_c_cut'], ['word', 'cut', 'slide'], ['do', 'snip'], ['hand', 'trim', 'c_trim'], ['do', 'mirror'], ['wait', 2.4], ['do', 'strut'], ['say', 'c_star'], ['rexie', 'clap'], ['wait', 1.2]] },
    { id: 'end', shot: 'field', set: { cat: 'far' }, steps: [['line', 'The cat ran to us.', ['h_the', 'c_cat', 'c_ran', 'c_to', 'c_us'], 'c_s2'], ['do', 'ran'], ['rexie', 'hug'], ['do', 'squash'], ['say', 'c_all'], ['rexie', 'dance'], ['do', 'party'], ['say', 'c_end'], ['shot', null], ['wait', .8], ['book', 4]] }
  ], [
    /* the second time: he knows this snow. Hats for everybody, a thief under a tower of hats, and a hut that is cozy too */
    { id: 'again', shot: 'sky', set: { cat: 'cloud', snow: true }, steps: [['wait', 1.2], ['say', 'r_c_again'], ['do', 'whiskers'], ['rexie', 'giggle'], ['do', 'meow'], ['wait', .6], ['do', 'down'], ['wait', .6]] },
    { id: 'hat', shot: 'field', set: { cat: 'fluffy' }, steps: [['do', 'zip'], ['do', 'shiver'], ['say', 'r_c_hat'], ['word', 'hat', 'all'], ['do', 'hats'], ['hand', 'hats', 'c_hats'], ['rexie', 'clap'], ['wait', 1]] },
    { id: 'hut', shot: 'field', set: { cat: 'thin', friends: 'hats' }, steps: [['do', 'sad'], ['say', 'c_more'], ['line', 'The hut is in a hat.', ['h_the', 'c_hut', 'v_is', 'h_in', 'h_a', 'c_hat'], 'c_s3'], ['do', 'huthat'], ['rexie', 'gasp'], ['wait', 1.4], ['rexie', 'giggle'], ['wait', .8]] },
    { id: 'run', shot: 'field', set: { cat: 'thin', friends: 'hats', hut: 'hat' }, steps: [['do', 'shiver'], ['do', 'steal'], ['say', 'c_steal'], ['say', 'r_c_run'], ['word', 'run', 'slide'], ['do', 'chase'], ['rexie', 'giggle'], ['wait', 1]] },
    { id: 'hug', shot: 'field', set: { cat: 'tower', friends: 'bare', hut: 'bare' }, steps: [['say', 'r_c_hug'], ['word', 'hug', 'write'], ['do', 'ran'], ['rexie', 'hug'], ['do', 'squash'], ['say', 'c_all'], ['rexie', 'dance'], ['do', 'party'], ['say', 'c_end'], ['shot', null], ['wait', .8], ['book', 4]] }
  ]] };
