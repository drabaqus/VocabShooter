/**
 * Which Firebase project the game talks to. These values are sent to every browser and are not
 * secrets: firestore.rules decide who may read what. Never put a private key in this repository.
 */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDVr-BLorfo5d_poLXWe6DL2akb7XpVIrc',
  authDomain: 'vocab-shooter-b7c7e.firebaseapp.com',
  projectId: 'vocab-shooter-b7c7e',
  appId: '1:127528523962:web:c9947783de294a85c18a83',
} as const;

/** Local stand-ins for tests by hand: `VITE_EMULATORS=1 npm run dev`. */
export const EMULATORS = { host: '127.0.0.1', authPort: 9099, storePort: 8080 } as const;

/** Players must be at least this old to sign in (Finnish Data Protection Act, section 5). */
export const MIN_ACCOUNT_AGE = 13;

/** Where players can ask about their data. */
export const CONTACT_URL = 'https://github.com/drabaqus/VocabShooter/issues';
