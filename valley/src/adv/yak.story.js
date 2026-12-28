// THE YAK WHO SAID NO (SEASON-1.md, adventure 7): the script.
// Check: node test/check_adv.mjs yak   and   node test/props.mjs yak
// New here: blow = his finger makes the wind, and the wind carries the wig, any stroke in any direction; sooner or later the web has it.
// pull (second time) = he pulls on a rope, and every pull lifts one plank into the bridge: ten, and then eleven, twelve, thirteen.
// Left out of SEASON-1 for now: drawing the wig himself (Nub's body is drawn already), the trick questions, the better hat, the caves of the web.
const field = [[1.0, 3.1, 11.4], [.30, 1.65, -.2], [.1, 3.7, 16.2], [-.1, 2.3, -.2]], near = [[.25, 2.6, 9.4], [-.05, 1.35, 1.0], [-.1, 3.3, 14.4], [-.25, 1.8, 1.0]];
export default { id: 'yak', week: 7, book: 7, title: 'The Yak Who Said No', bookLine: 'y_book', before: { yak: 'none' }, after: { yak: 'none' }, models: ['yakbody', 'yakhead', 'wig', 'cathead', 'vet', 'kidbody', 'kidhead', 'yakvan'], rexie: [-1.95, 2.3],
  clips: ['y_n11', 'y_n12', 'y_n13'], shots: { field, near },
  plays: [[
    /* the first time: a yak who has lost his yes, and a wig that is not a wig */
    { id: 'pass', shot: 'field', set: { yak: 'bare', wig: 'none' }, steps: [['wait', .8], ['do', 'no'], ['rexie', 'gasp'], ['say', 'r_y_big'], ['do', 'no'], ['say', 'y_may'], ['do', 'cookie'], ['say', 'y_cookie'], ['do', 'tear'], ['wait', .8]] },
    { id: 'wig', shot: 'field', set: { yak: 'bare', wig: 'none', cookie: true }, steps: [['do', 'shine'], ['say', 'r_y_wig'], ['word', 'wig', 'all'], ['do', 'wig'], ['say', 'y_wig'], ['rexie', 'clap'], ['wait', 1], ['do', 'gone'], ['say', 'y_wind'], ['rexie', 'gasp'], ['wait', .4]] },
    { id: 'web', shot: 'near', set: { yak: 'bare', wig: 'wind', cookie: true }, steps: [['say', 'r_y_web'], ['word', 'web', 'all'], ['do', 'web'], ['hand', 'blow', 'y_blow'], ['do', 'caught'], ['say', 'y_caught'], ['rexie', 'clap'], ['wait', .6]] },
    { id: 'vet', shot: 'near', set: { yak: 'bare', wig: 'web', web: true, cookie: true }, steps: [['do', 'purr'], ['say', 'r_y_vet'], ['word', 'vet', 'slide'], ['do', 'vet'], ['do', 'listen'], ['say', 'y_vet'], ['wait', .5], ['line', 'It is a cat!', ['v_it', 'v_is', 'h_a', 'c_cat'], 'y_s1'], ['do', 'cat'], ['rexie', 'gasp'], ['wait', 1]] },
    { id: 'yes', shot: 'field', set: { yak: 'bare', wig: 'cat', cookie: true }, steps: [['do', 'beg'], ['say', 'y_no'], ['do', 'no'], ['say', 'r_y_yes'], ['word', 'yes', 'all'], ['do', 'yes'], ['say', 'y_yes'], ['do', 'eat'], ['rexie', 'clap'], ['wait', .6]] },
    { id: 'end', shot: 'field', set: { yak: 'happy', wig: 'hat' }, steps: [['do', 'aside'], ['say', 'y_door'], ['wait', .6], ['rexie', 'dance'], ['do', 'party'], ['say', 'y_end'], ['shot', null], ['wait', .8], ['book', 7]] }
  ], [
    /* the second time: a kid who helps, a bridge with a hole, a van that was a good van, and forty cookies */
    { id: 'kid', shot: 'near', set: { yak: 'happy', wig: 'hat', side: true }, steps: [['do', 'mess'], ['say', 'y_mess'], ['say', 'r_y_kid'], ['word', 'kid', 'all'], ['do', 'kid'], ['do', 'munch'], ['say', 'y_eat'], ['rexie', 'giggle'], ['wait', .6]] },
    { id: 'bridge', shot: 'near', set: { yak: 'happy', wig: 'hat', side: true, kid: true }, steps: [['do', 'bridge'], ['say', 'y_hole'], ['hand', 'pull', 'y_pull'], ['do', 'count'], ['say', 'y_ten3'], ['do', 'trot'], ['rexie', 'clap'], ['wait', .4], ['do', 'stow']] },
    { id: 'van', shot: 'field', set: { yak: 'happy', wig: 'hat', side: true }, steps: [['do', 'yawn'], ['say', 'r_y_van'], ['word', 'van', 'all'], ['do', 'van'], ['line', 'Can a yak sit in a van? Yes!', ['y_can', 'h_a', 'y_yak', 'y_sit', 'h_in', 'h_a', 'y_van', 'y_yesw'], 'y_s2'], ['do', 'sit'], ['wait', .8], ['say', 'y_once'], ['rexie', 'giggle'], ['do', 'tow'], ['wait', .4]] },
    { id: 'wet', shot: 'field', set: { yak: 'happy', wig: 'hat', side: true }, steps: [['do', 'cloud'], ['say', 'r_y_wet'], ['word', 'wet', 'slide'], ['line', 'The yak is wet.', ['h_the', 'y_yak', 'v_is', 'y_wet'], 'y_s3'], ['do', 'soak'], ['wait', .8], ['do', 'shake'], ['say', 'y_shake'], ['rexie', 'giggle'], ['wait', .6]] },
    { id: 'yum', shot: 'field', set: { yak: 'happy', wig: 'hat', side: true }, steps: [['say', 'r_y_yum'], ['word', 'yum', 'write'], ['do', 'heap'], ['do', 'forty'], ['say', 'y_forty'], ['rexie', 'dance'], ['do', 'party'], ['say', 'y_end2'], ['do', 'yawn'], ['shot', null], ['wait', .8], ['book', 7]] }
  ]] };
