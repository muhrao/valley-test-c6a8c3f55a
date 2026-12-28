// THE HILL FULL OF JAM (SEASON-1.md, adventure 6): the script.
// Check: node test/check_adv.mjs jam   and   node test/props.mjs jam
// New here: holes = he pokes holes in the new lid, as many as he likes; one makes a fountain, many a sprinkler. The lid is remembered for the second play.
// split = ten jugs in a row, he slides a stick between them; every way makes ten.
// Left out of SEASON-1 for now: Nub himself (his drawn body is kept with adventure 5), the hat and the sandwich, Bibi, the lake at night, the caves in the bread.
export default { id: 'jam', week: 6, book: 6, title: 'The Hill Full of Jam', bookLine: 'j_book', before: { jam: 'none' }, after: { jam: 'none' }, models: [], rexie: [-3.35, 2.3], rabbit: [[-5.4, -.4], [-5.7, .4]],
  clips: ['j_one', 'j_many', 'j_t0', 'j_t1', 'j_t2', 'j_t3', 'j_t4', 'j_t5', 'j_t6', 'j_t7', 'j_t8', 'j_t9', 'j_t10'],
  shots: { field: [[-.5, 3.1, 11.4], [-1.15, 1.65, -.2], [-.9, 3.7, 15.6], [-1.3, 2.3, -.2]], near: [[-1.2, 2.6, 9.4], [-1.5, 1.35, 1.0], [-1.4, 3.3, 13.0], [-1.5, 1.8, 1.0]] },
  plays: [[
    /* the first time: the slowest chase in the world, and a bump that was bread all along */
    { id: 'jam', shot: 'field', set: { flow: 1, lid: 'off', house: true }, steps: [['wait', .8], ['do', 'ooze'], ['rexie', 'gasp'], ['say', 'r_j_jam'], ['say', 'j_off'], ['do', 'snail'], ['say', 'j_slow'], ['rexie', 'giggle'], ['wait', .6]] },
    { id: 'fan', shot: 'field', set: { flow: 2, lid: 'off', house: true, snail: true }, steps: [['say', 'r_j_fan'], ['word', 'fan', 'all'], ['do', 'fan'], ['do', 'blow'], ['say', 'j_up'], ['do', 'rain'], ['rexie', 'giggle'], ['wait', .6]] },
    { id: 'leg', shot: 'field', set: { flow: 2, lid: 'off', house: true, snail: true }, steps: [['say', 'r_j_leg'], ['word', 'leg', 'all'], ['do', 'leg'], ['do', 'step'], ['say', 'j_step'], ['rexie', 'clap'], ['wait', .6]] },
    { id: 'log', shot: 'field', set: { flow: 3, lid: 'off', house: true, legs: true, snail: true }, steps: [['say', 'r_j_log'], ['word', 'log', 'slide'], ['do', 'log'], ['say', 'j_stop'], ['wait', .5], ['do', 'dive'], ['line', 'He is in the jam.', ['j_he', 'v_is', 'h_in', 'h_the', 'j_jam'], 'j_s1'], ['do', 'swim'], ['rexie', 'giggle'], ['wait', .6]] },
    { id: 'lid', shot: 'field', set: { flow: 3, lid: 'off', house: true, legs: true, log: true, snail: 'in' }, steps: [['say', 'r_j_lid'], ['word', 'lid', 'all'], ['shot', 'near'], ['do', 'lid'], ['hand', 'holes', 'j_lid'], ['do', 'cover'], ['do', 'spray'], ['rexie', 'gasp'], ['wait', .6]] },
    { id: 'end', shot: 'field', set: { flow: 3, lid: 'on', house: true, legs: true, log: true, snail: 'in' }, steps: [['say', 'j_bump'], ['do', 'bread'], ['rexie', 'gasp'], ['say', 'j_bread'], ['do', 'spread'], ['rexie', 'dance'], ['do', 'party'], ['say', 'j_end'], ['shot', null], ['wait', .8], ['book', 6]] }
  ], [
    /* the second time: ten jugs, a jet, lamps, and the ants' first day off */
    { id: 'jug', shot: 'near', set: { flow: 2, lid: 'on' }, steps: [['do', 'spray'], ['say', 'r_j_jug'], ['word', 'jug', 'all'], ['do', 'jugs'], ['hand', 'split', 'j_ten'], ['do', 'count'], ['rexie', 'clap'], ['do', 'stow'], ['wait', .5]] },
    { id: 'jet', shot: 'field', set: { flow: 3, lid: 'on' }, steps: [['say', 'r_j_jet'], ['word', 'jet', 'slide'], ['do', 'jet'], ['say', 'j_lots'], ['rexie', 'giggle'], ['wait', .6]] },
    { id: 'lit', shot: 'field', set: { flow: 3, lid: 'on' }, steps: [['do', 'lamps'], ['say', 'r_j_lit'], ['word', 'lit', 'all'], ['do', 'lit'], ['say', 'j_glow'], ['wait', .8]] },
    { id: 'fun', shot: 'field', set: { flow: 3, lid: 'on', lamps: 'lit' }, steps: [['do', 'ants'], ['say', 'j_ants'], ['say', 'r_j_fun'], ['word', 'fun', 'write'], ['do', 'dance'], ['line', 'It is fun!', ['v_it', 'v_is', 'j_fun'], 'j_s2'], ['rexie', 'dance'], ['do', 'party'], ['say', 'j_end2'], ['shot', null], ['wait', .8], ['book', 6]] }
  ]] };
