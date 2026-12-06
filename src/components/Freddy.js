import { createAvatar } from '@bible-strong/avatar-react';
import freddy from '../data/freddy.avatar.json';

/* Freddy, the CipherSchools mascot and the face of Freddy A.I.
   Made in Avatar Lab (avatars.bible-strong.app); the file is checked once here.
   Props: state, face, size, lookAt, followPointer, paused, settleAfterMs, ref.poke(gesture). */
const Freddy = createAvatar(freddy);

export default Freddy;
