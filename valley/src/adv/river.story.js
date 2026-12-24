// THE RIVER IN THE POT (SEASON-1.md, adventure 3): the script. Plain data. How to write one: ADVENTURES.md. Check it: node test/check_adv.mjs
// New here: three things he does with his hand. wipe = rub the mud off the glass, lids = open the pots, lead = show the river the way home; it runs along his own line and a brook stays there for good.
export default { id: 'river', week: 3, book: 3, title: 'The river in the pot', bookLine: 'v_book', before: { river: 'full' }, after: { river: 'full' }, models: ['pig', 'fish'], rexie: [-1.95, 2.3],
  shots: { bank: [[1.3, 3.1, 11.4], [.95, 1.75, -.4], [.9, 3.7, 15.6], [.85, 2.4, -.4]], pots: [[-.4, 3.1, 11.2], [-.2, 1.75, -.4], [-.6, 3.7, 15.0], [-.6, 2.3, -.4]] },
  plays: [[
    /* the first time: who threw that, the longest bathroom, and the way home */
    { id: 'gone', shot: 'bank', set: { river: 'gone', fish: 'line' }, steps: [['wait', 1.4], ['look', 'river'], ['rexie', 'gasp'], ['wait', .8], ['say', 'r_v_gone'], ['say', 'v_note'], ['wait', .5], ['do', 'cough'], ['say', 'v_fish']] },
    { id: 'mud', shot: 'bank', set: { river: 'gone', fish: 'line' }, steps: [['say', 'r_v_mud'], ['word', 'mud', 'all'], ['do', 'splat'], ['hand', 'wipe', 'v_wipe'], ['wait', .5], ['do', 'dadwave'], ['say', 'v_dad'], ['rexie', 'giggle'], ['wait', 1.2], ['do', 'dadgo']] },
    { id: 'dig', shot: 'bank', set: { river: 'gone', fish: 'line', dog: 'there' }, steps: [['say', 'r_v_dig'], ['word', 'dig', 'all'], ['do', 'dig'], ['do', 'pig'], ['rexie', 'gasp'], ['wait', .8], ['say', 'v_sorry'], ['do', 'digfar'], ['do', 'pigfar'], ['wait', .8], ['say', 'v_same'], ['rexie', 'giggle'], ['wait', 1.2]] },
    { id: 'pot', shot: 'pots', rexie: [-3.6, 1.6], set: { river: 'gone', fish: 'line', pots: 'row' }, steps: [['do', 'slosh'], ['say', 'r_v_slosh'], ['line', 'It is in a pot.', ['v_it', 'v_is', 'h_in', 'h_a', 'v_pot'], 'v_s1'], ['do', 'shiver'], ['word', 'pot', 'slide'], ['do', 'open'], ['rexie', 'gasp'], ['say', 'r_v_home'], ['hand', 'lead', 'v_lead'], ['do', 'fill'], ['rexie', 'dance'], ['say', 'v_end'], ['wait', .6]] },
    { id: 'end', shot: 'bank', set: { river: 'full', fish: 'swim', dad: 'there' }, steps: [['do', 'dadwave'], ['wait', 1.2], ['line', 'Dad is in the mud.', ['v_dadw', 'v_is', 'h_in', 'h_the', 'v_mud'], 'v_s2'], ['do', 'dadsit'], ['rexie', 'giggle'], ['wait', 1.6], ['rexie', 'dance'], ['do', 'party'], ['shot', null], ['wait', .8], ['book', 3]] }
  ], [
    /* the second time: the mop that will not stop, what else is in the pots, and a pig who rides home */
    { id: 'again', shot: 'bank', set: { river: 'gone', fish: 'line' }, steps: [['wait', 1.2], ['rexie', 'gasp'], ['say', 'r_v_again'], ['do', 'cough'], ['wait', .6]] },
    { id: 'mop', shot: 'bank', set: { river: 'gone', fish: 'line' }, steps: [['say', 'r_v_mop'], ['word', 'mop', 'all'], ['do', 'mop'], ['say', 'v_mop'], ['do', 'mopup'], ['rexie', 'giggle'], ['wait', 1.4]] },
    { id: 'top', shot: 'pots', rexie: [-3.6, 1.6], set: { river: 'gone', fish: 'line', pots: 'row' }, steps: [['say', 'r_v_top'], ['word', 'top', 'all'], ['do', 'loose'], ['hand', 'lids', 'v_lids'], ['rexie', 'gasp'], ['wait', .8]] },
    { id: 'home', shot: 'pots', rexie: [-3.6, 1.6], set: { river: 'gone', fish: 'line', pots: 'found' }, steps: [['say', 'r_v_home'], ['hand', 'lead', 'v_lead'], ['do', 'fill'], ['rexie', 'clap'], ['say', 'v_end'], ['wait', .5]] },
    { id: 'end', shot: 'bank', set: { river: 'full', fish: 'swim' }, steps: [['line', 'The pig is on top.', ['h_the', 'v_pig', 'v_is', 'v_on', 'v_top'], 'v_s3'], ['do', 'pigtop'], ['say', 'r_v_bath'], ['rexie', 'giggle'], ['wait', 1.6], ['rexie', 'dance'], ['do', 'party'], ['shot', null], ['wait', .8], ['book', 3]] }
  ]] };
