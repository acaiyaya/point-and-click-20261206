import { BELL_SONG, ITEM_LABEL, LANTERNS } from './config.js';

const line = (speaker, text) => ({ speaker, text });
const rin = text => line('Rin', text);

const conversations = {
  mara: state => state.flags.maraTeaGiven ? [
    line('Mara', 'You brought me tea, child — the river remembers kindness.'),
    line('Mara', state.flags.dockLanternLit
      ? 'I can see the dock light on the water again. Follow it to Tobi on the near bank.'
      : 'There is oil and a wick in the workshop. Carry one flame to every post.'),
    line('Mara', BELL_SONG),
  ] : [
    line('Mara', 'The lanterns went dark at dusk. Now the ferry can’t find its way home.'),
    line('Mara', 'I have the workshop key somewhere. A cup of hot tea might help my old hands find it.'),
    line('Mara', 'Take some from the kettle. I set out your cup before I left the house.'),
  ],
  tobi: state => state.flags.tobiCraneGiven ? [
    line('Tobi', 'You brought her crane back to me. Come tomorrow, I think I’ll fold another.'),
    line('Tobi', state.flags.bridgeLanternLit
      ? 'The flame holds steady here. You can cross to the shrine whenever you’re ready.'
      : 'The line’s clear now. Touch your flame to the bridge lantern before you cross.'),
    line('Tobi', state.flags.coinOffered
      ? 'I reckon the far bank can hear us again.'
      : 'I saw a round glint in the koi pond. Try the silver hook I lent you.'),
  ] : [
    line('Tobi', 'My line’s caught round the lantern. It’ll snap clean through if I lower the bridge.'),
    line('Tobi', 'My wife and I used to fold cranes while we waited for bites. The wind took my last one.'),
    line('Tobi', 'I’d like to hold it once more, if it turns up. Then I’ll get this line loose.'),
  ],
  ferryman: state => state.flags.coinOffered ? [
    line('Ferryman', 'A coin from the old ferry. I used to carry it in my shoe for luck.'),
    line('Ferryman', LANTERNS.every(id => state.lit.includes(id))
      ? 'Three lights on the water. Now let the bell stones sing me home.'
      : 'The ferry needs three lights to find the channel. Bring fire to any post still dark.'),
    line('Ferryman', state.flags.bellOrderKnown
      ? 'Mara taught you the river’s song. Tap its stones here in the order she sang.'
      : 'There was a song for the stones. Ask Mara if she still remembers it.'),
  ] : [
    line('Ferryman', 'I can see the shore, but it slips away when I try to touch it.'),
    line('Ferryman', 'A little weight in the offering bowl might be enough to draw me back.'),
    line('Ferryman', 'One old river coin will do. There’s no toll for crossing home.'),
  ],
};

export const talk = (id, state) => conversations[id](state);

export const gifts = {
  tea: [
    line('Mara', 'Jasmine. You remembered. Here, take the brass key, and keep your cup.'),
    line('Mara', 'When you reach the shrine, sing the stones in order. Moon first, then crane, then tide.'),
    rin('I’ll keep that in my journal. Warm your hands, Mara. I’ll look for a way to carry the fire.'),
  ],
  crane: [
    line('Tobi', 'See the crease under its wing? She taught me to do that so it would sit upright.'),
    line('Tobi', 'I’ve got the line now. Here’s my silver hook. I’m lowering the bridge for you.'),
    line('Tobi', 'Take the crane on to the shrine. Let her see the far bank one more time.'),
  ],
  coin: [
    line('Ferryman', 'The coin is warm. Someone has been carrying it a long way.'),
    line('Ferryman', 'I remember the tiller in my hands now. When all three lights burn, play me the bell song.'),
    line('Ferryman', 'I’ll carry whoever is waiting on either bank. That was always the promise.'),
  ],
  dawn: [
    line('Ferryman', 'There’s the far bank. Look, Rin — they’ve left a light in every window.'),
    line('Ferryman', 'Come aboard whenever you like. I know the crossing now.'),
  ],
};

const looks = {
  door: state => state.flags.doorUnlocked
    ? 'The brass lock is open. Inside, shadows of lanterns sway on their pegs.'
    : 'The workshop door has a little brass lock. Mara keeps the key in her sleeve.',
  'dock-lantern': state => state.lit.includes('dock-lantern')
    ? 'The first light marks the safe path to the near end of Moon Bridge.'
    : 'The dock lantern is cold. An ember in a carrying lantern could wake it.',
  pond: state => state.flags.coinFound
    ? 'Without its coin the pool looks deeper. A koi noses the thread left on the stone.'
    : 'Something round flashes under the koi. A loop through its rim drifts above the mud.',
  kettle: 'The lid is whispering. Mara’s jasmine tea is still hot enough to steam.',
  rope: state => state.lit.length
    ? 'The rope leads out past the light. Someone on the ferry draws it gently taut.'
    : 'The ferry rope lies slack. No one will cross while the channel is dark.',
  mara: 'Mara has wrapped her hands into her sleeves. She’s too proud to ask for another shawl.',
  'bridge-path': 'A footpath winds past the reeds to the near bank of Moon Bridge.',
  workbench: 'Oil, then wick, then a spark. Three burns on the wood mark the order in which I learned it.',
  'oil-flask': 'A chipped blue flask of clear lamp oil. There’s just enough to soak a wick.',
  'wick-spool': 'A coil of dry cotton. Flint will catch it once it’s soaked in oil.',
  'paper-crane': 'The crease under the wing is Tobi’s. He folds these when the fish aren’t biting.',
  rack: state => state.flags.flameMade
    ? 'The carrying lantern’s peg is empty. Its little flame can wake every post on the river.'
    : 'Three empty lanterns. The smallest has a carrying handle and room for a single wick.',
  window: 'The reeds bend toward the workshop window. When I was little I thought they were listening.',
  'dock-door': 'Jasmine drifts in from the dock through the open door.',
  'bridge-lantern': state => state.lit.includes('bridge-lantern')
    ? 'The light breaks into long pieces on the current. Tobi’s line is neatly coiled below it.'
    : 'A fishing line is twisted around the lantern bracket. It needs to be cleared first.',
  tobi: 'Tobi’s fingers keep worrying a fold in his sleeve, making a little wing and smoothing it out.',
  rod: state => state.flags.tobiCraneGiven
    ? 'Tobi tied a clean knot while I watched. The rod can rest for tonight.'
    : 'The rod is under tension. Pulling it would cinch the line tighter around the bracket.',
  reflection: 'A moon in the sky and a moon in the water. Only one of them shakes when the wind comes up.',
  'crane-shrine': state => state.flags.tobiCraneGiven
    ? 'Tobi’s crane fits between my palms. I’ll carry it where he asked.'
    : 'Little stone cranes face the far bank. The newest has a sprig of wild mint tucked under its wing.',
  'bridge-crossing': state => state.flags.bridgeLowered
    ? 'The deck is down. Beyond the bridge, the shrine stairs rise out of the mist.'
    : 'The far span is raised. Tobi is minding the winch on the near bank.',
  'dock-path': 'The path back to Kiri follows the reeds all the way to the dock.',
  'shrine-lantern': state => state.lit.includes('shrine-lantern')
    ? 'The third light makes a path all the way through the channel.'
    : 'The shrine lantern is coated in salt. The iron still holds a little warmth from last night.',
  'stone-moon': 'A crescent worn smooth by thumbs. The moon stone hums low and clear.',
  'stone-crane': 'A crane is cut into this stone, its wings open. It sings a bright, thin note.',
  'stone-tide': 'Three ripples mark the tide stone. Its note takes a long time to fade.',
  bowl: state => state.flags.coinOffered
    ? 'The old coin is lying flat in the offering bowl. Its reflection moves like a little flame.'
    : 'There’s a circular mark inside the offering bowl, about the size of an old ferry coin.',
  ferryman: state => state.flags.coinOffered
    ? 'There are river stains high on his coat. Where the moon hits him, he looks almost solid.'
    : 'The outline of a man waits by a mooring post. The river shows through his coat.',
  'bridge-exit': 'Steps curl back down to Moon Bridge. The river is quiet under the steps.',
};

export function examine(id, state) {
  const look = looks[id];
  return [rin(typeof look === 'function' ? look(state) : look)];
}

const objections = {
  door: 'The workshop door needs Mara’s brass key.',
  'dock-lantern': 'The dock post needs a flame I can carry through the wind.',
  pond: 'I need something with a narrow hook to catch the loop under the water.',
  kettle: 'The kettle’s ready to pour into my tea cup.',
  rope: 'The ferry rope has to stay fixed to the dock.',
  mara: 'Mara has both hands tucked away. She’d only reach for something hot to drink.',
  'bridge-path': 'I can follow the reed path on foot.',
  workbench: 'The bench is scarred enough. I can work with the oil and wick in my hands.',
  'oil-flask': 'I should pick the flask up before I try to use its oil.',
  'wick-spool': 'The spool is easier to work with once I take it off its peg.',
  'paper-crane': 'I should lift the crane carefully by its folded belly.',
  rack: 'The rack is for hanging lanterns. The small one already has a carrying handle.',
  window: 'The workshop glass is thin, and I’d rather keep the river outside.',
  'dock-door': 'The door to the dock is already open.',
  'bridge-lantern': 'The bridge post takes a sheltered flame once Tobi clears his line.',
  tobi: 'Tobi is thinking of a fold of paper small enough to fit in his palm.',
  rod: 'The line is Tobi’s to untangle. I’d only make the knot tighter.',
  reflection: 'I can’t put anything into a reflection without disturbing the river.',
  'crane-shrine': 'The stone cranes have their wings set toward the water. I’ll leave them be.',
  'bridge-crossing': 'The winch is Tobi’s. I can cross when he sets the span down.',
  'dock-path': 'The path to Kiri is clear. I can walk it with my hands free.',
  'shrine-lantern': 'The shrine post needs the First Flame from the workshop.',
  'stone-moon': 'The crescent sounds when I touch it with my bare hand.',
  'stone-crane': 'The crane stone answers a touch on its wing.',
  'stone-tide': 'I have to brush the tide stone with my fingers to hear it.',
  bowl: 'The mark in the bowl is round and small, like an old ferry coin.',
  ferryman: 'I should leave a coin in the bowl if I want him to take shape.',
  'bridge-exit': 'The bridge steps are wide enough to walk without help.',
};

const itemHints = {
  'tea-cup': 'Fill the cup from the kettle at Kiri.',
  flint: 'A spark will take on an oiled wick.',
  'hot-tea': 'Mara is waiting for the tea.',
  'brass-key': 'Mara’s key fits the workshop door.',
  'oil-flask': 'Pour the oil over the cotton wick.',
  'wick-spool': 'Soak the cotton in lamp oil first.',
  'paper-crane': 'Tobi might recognize the fold under its wing.',
  'oiled-wick': 'Strike a spark from the flint to light the wick.',
  'lit-lantern': 'Carry the First Flame to the lantern posts.',
  'silver-hook': 'The hook could catch the loop on the coin in the koi pond.',
  'offering-coin': 'The coin fits the mark inside the shrine’s offering bowl.',
};

export function refuse(item, id) {
  return [rin(`I’ll keep my ${ITEM_LABEL[item].toLowerCase()}. ${objections[id]}`)];
}

export function refusePair(first, second) {
  return [rin(`${ITEM_LABEL[first]} and ${ITEM_LABEL[second].toLowerCase()} won’t fit together. ${itemHints[first]}`)];
}
