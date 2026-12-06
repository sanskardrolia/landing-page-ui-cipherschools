import { createAvatar } from '@bible-strong/avatar-react';
import freddy from '../data/freddy.avatar.json';

/* Kobi, the CipherSchools mascot and companion (the code still calls him Freddy).
   Made in Avatar Lab (avatars.bible-strong.app); the file is checked once here.
   Props: state, face, size, lookAt, followPointer, paused, settleAfterMs, ref.poke(gesture). */
const Freddy = createAvatar(freddy);

export default Freddy;
