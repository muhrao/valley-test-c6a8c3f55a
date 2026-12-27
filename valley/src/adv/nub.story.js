// WHO IS "NU"? (SEASON-1.md, adventure 5): the script.
// Check: node test/check_adv.mjs nub   and   node test/props.mjs nub
// New here: draw = he draws Nub a new body, any shape at all. That IS Nub from then on: in every scene, in the second play, and in the valley.
// share (second time) = five eggs, two nests, any way he likes; each way hatches another chick.
// Left out of SEASON-1 for now: the interviews, the egg written as a word (three letters, two sounds), the zoom into a pencil line, Rexie turning red.
export default { id: 'nub', week: 5, book: 5, title: 'Who is Nu?', bookLine: 'n_book', before: { nub: 'none' }, after: { nub: 'none' }, models: ['hen', 'nubby', 'whale', 'chick', 'bus'], rexie: [-1.95, 2.3],
  clips: ['n_five0', 'n_five1', 'n_five2', 'n_five3', 'n_five4', 'n_five5'],
  shots: { field: [[1.0, 3.1, 11.4], [.30, 1.65, -.2], [.6, 3.7, 15.6], [.15, 2.3, -.2]], near: [[.25, 2.6, 9.4], [-.20, 1.35, 1.0], [.1, 3.3, 13.0], [-.20, 1.8, 1.0]] },
  plays: [[
    /* the first time: a robbed hen, a note, a somebody as small as a thumb, and a kind thought that is too big */
    { id: 'note', shot: 'field', set: { hen: 'bare', nest: 0, nub: 'none' }, steps: [['wait', 1], ['do', 'cluck'], ['rexie', 'gasp'], ['say', 'r_n_eggs'], ['say', 'n_pants'], ['wait', .8], ['do', 'blush'], ['rexie', 'giggle'], ['wait', 1], ['do', 'note'], ['say', 'n_note'], ['wait', .4]] },
    { id: 'nub', shot: 'near', set: { hen: 'bare', nest: 0, nub: 'none', note: true }, steps: [['look', 'note'], ['say', 'r_n_who'], ['word', 'nub', 'all'], ['do', 'pop'], ['rexie', 'gasp'], ['wait', .8], ['say', 'r_n_tiny'], ['do', 'bow'], ['wait', .6]] },
    { id: 'big', shot: 'near', set: { hen: 'bare', nest: 0, nub: 'tiny' }, steps: [['say', 'r_n_big'], ['word', 'big', 'all'], ['do', 'big'], ['rexie', 'gasp'], ['wait', 1.2], ['say', 'n_oops'], ['do', 'rub'], ['wait', 1.4], ['say', 'n_pardon'], ['rexie', 'giggle'], ['wait', .8]] },
    { id: 'draw', shot: 'near', set: { hen: 'bare', nest: 0, nub: 'eyes' }, steps: [['say', 'r_n_draw'], ['hand', 'draw', 'n_draw'], ['do', 'look'], ['say', 'n_new'], ['line', 'It is Nub!', ['v_it', 'v_is', 'n_nub'], 'n_s1'], ['do', 'hello'], ['rexie', 'clap'], ['wait', 1]] },
    { id: 'ten', shot: 'field', set: { hen: 'bare', nest: 0, nub: 'drawn' }, steps: [['say', 'r_n_ten'], ['word', 'ten', 'all'], ['do', 'sock'], ['do', 'ten'], ['say', 'n_sock'], ['do', 'cluck'], ['rexie', 'clap'], ['wait', .8]] },
    { id: 'end', shot: 'field', set: { hen: 'bare', nest: 10, nub: 'drawn' }, steps: [['say', 'r_n_bus'], ['word', 'bus', 'slide'], ['do', 'bus'], ['do', 'aboard'], ['line', 'Go, Nub, go!', ['n_go', 'n_nub', 'n_go'], 'n_s2'], ['do', 'drive'], ['rexie', 'dance'], ['do', 'party'], ['say', 'n_end'], ['shot', null], ['wait', .8], ['book', 5]] }
  ], [
    /* the second time: everything Nub ever tidied, feathers, five eggs in two nests, and one egg that belongs to nobody */
    { id: 'bag', shot: 'field', set: { hen: 'bare', nub: 'drawn', side: true }, steps: [['do', 'hello'], ['say', 'r_n_bag'], ['word', 'bag', 'all'], ['do', 'bag'], ['wait', .5], ['do', 'spill'], ['rexie', 'gasp'], ['say', 'n_bag'], ['wait', .6]] },
    { id: 'tub', shot: 'field', set: { hen: 'bare', nub: 'drawn', bag: true, out: true, side: true }, steps: [['do', 'dry'], ['say', 'r_n_tub'], ['word', 'tub', 'all'], ['do', 'tub'], ['wait', .7], ['say', 'n_tub'], ['do', 'spout'], ['rexie', 'giggle'], ['do', 'tidy'], ['wait', .6]] },
    { id: 'red', shot: 'field', set: { hen: 'bare', nub: 'drawn', afloat: true }, steps: [['do', 'blush'], ['say', 'r_n_red'], ['word', 'red', 'slide'], ['do', 'red'], ['wait', .6], ['do', 'cluck'], ['rexie', 'clap'], ['wait', .8]] },
    { id: 'share', shot: 'near', set: { hen: 'red', nub: 'drawn', afloat: true }, steps: [['do', 'nests'], ['hand', 'share', 'n_share'], ['do', 'count'], ['do', 'hatch'], ['rexie', 'clap'], ['wait', 1], ['do', 'home'], ['wait', .4]] },
    { id: 'spare', shot: 'near', set: { hen: 'red', nub: 'drawn', afloat: true }, steps: [['do', 'spare'], ['say', 'n_spare'], ['line', 'Is it a bug? No!', ['v_is', 'v_it', 'h_a', 'n_bug', 'n_no'], 'n_s3'], ['do', 'crack'], ['rexie', 'gasp'], ['say', 'n_mama'], ['do', 'behind'], ['say', 'n_me'], ['do', 'mama'], ['wait', 1]] },
    { id: 'bed', shot: 'near', set: { hen: 'red', nub: 'drawn', afloat: true, chick: true }, steps: [['say', 'r_n_bed'], ['word', 'bed', 'write'], ['do', 'bed'], ['wait', 1], ['do', 'snore'], ['say', 'n_end2'], ['rexie', 'dance'], ['do', 'party'], ['shot', null], ['wait', .8], ['book', 5]] }
  ]] };
