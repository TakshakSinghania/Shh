// What everybody says about him
export const SAYS: Record<string, string[]> = {
  him: ['…justify-content… center…', '…z-index… nine thousand…', '…no… two pixels… left…', '…who wrote this… oh… me…', '…!important…'],
  uphead: ['Hi.', 'I’m awake, I’m awake.', 'Were you talking to the furniture?', 'I am going to learn that guitar.', 'Is that button in the middle now?'],
  pillow: ['He drools. It’s fine. I’m fine.', 'I’m a very good listener.'],
  clock: ['I go off at seven. It’s my whole personality.', 'Don’t touch the bells.'],
  dust1: ['We live here.'], dust2: ['He swept once. We don’t talk about it.'], dust3: ['Rent-free.'],
  grille: ['Guter goo.', 'I’m not with them.'],
  chair: ['There’s a chair under here. It’s me.', 'Nobody’s sat on me since Monday.'],
  computer: ['Don’t close anything.', 'One of these tabs is playing music. We’ll never know which.'],
  fan: ['I’ve seen everything. Forty times a minute.'],
  bin: ['Bit salty, the last one.', 'I’m not judging. I’m digesting.'],
  rickety: ['Is it me, or is it the table?'], routewise: ['Turn left. No, your other left.'], sentosa: ['Your order’s nearly ready. It’s always nearly ready.'],
  plant: ['He waters me whenever the build fails. I’m thriving.'], worm: ['No spoilers. Well, some spoilers.'],
  amp: ['I’ve never been plugged in. Ask the guitar.'], spider: ['It’s quiet here. That’s what I like about him.'],
  guitar: ['Careful. I’m mostly dust.', 'That tickles.'],
};
/** What the furniture says once he’s awake */
export const INNOCENT: Record<string, string> = { pillow: 'I’m a pillow. I can’t talk.', clock: 'I’m a clock. I can’t talk.', guitar: 'I’m a guitar. I can’t talk.', spider: 'I’m a spider. I can’t talk.', grille: 'Coo.', dust1: 'I’m dust.', dust2: 'I’m dust.', dust3: 'I’m dust.' };
export const EATEN_SAYS = ['The first was a snake, because of his name. He got over it.', 'Tiny people holding up big letters. Crunchy.', 'Six posters. I was full after four.', 'A manga about a button nobody pressed. I cried, then I ate it.', 'A blank page. Hardly a meal.'];
export const PLOTS: Record<string, [name: string, plot: string]> = {
  css: ['CSS', 'A boy tries to centre a box. Thirty-four volumes in, he’s close.'],
  typescript: ['TypeScript', 'Everybody wears a helmet and nobody gets hurt. Then “any” turns up.'],
  react: ['React', 'One small thing changes, so the whole cast has to come out and do the scene again.'],
  webgl: ['WebGL', 'Six volumes of darkness. Then a triangle appears, and you cry.'],
  a11y: ['Accessibility', 'The hero is a Tab key. It gets everywhere in the end.'],
};
export const DARES = ['Ooh. Again.', 'Louder. He’s a heavy sleeper.', 'The clock says stop. Don’t stop.', 'Now all six at once.'];
