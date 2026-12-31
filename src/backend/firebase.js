// The real thing: Google login and the private list in Firebase.
const config = {
  apiKey: 'AIzaSyBf8tpOIcqkDvonpyU763iNL-ME7fXr4b0',
  authDomain: 'xmas-cards-pe3s7.firebaseapp.com',
  projectId: 'xmas-cards-pe3s7',
  storageBucket: 'xmas-cards-pe3s7.firebasestorage.app',
  messagingSenderId: '50595033205',
  appId: '1:50595033205:web:1c4b0643196472dceb083c',
};

export async function open() {
  const [{ initializeApp }, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp(config), au = auth.getAuth(app), db = fs.getFirestore(app);
  return {
    watchUser: onUser => auth.onAuthStateChanged(au, onUser),
    login() {
      const google = new auth.GoogleAuthProvider();
      google.setCustomParameters({ prompt: 'select_account' }); // always ask which account, so logging out really lets you switch
      return auth.signInWithPopup(au, google);
    },
    logout: () => auth.signOut(au),
    cards(user, onChange, onError) {
      const col = fs.collection(db, 'users', user.uid, 'cards');
      const stop = fs.onSnapshot(col, { includeMetadataChanges: true }, snap => onChange(snap.docs.map(d => [d.id, d.data()]), snap.metadata), onError);
      return { stop, set: (id, entry) => fs.setDoc(fs.doc(col, id), entry), remove: id => fs.deleteDoc(fs.doc(col, id)) };
    },
  };
}
