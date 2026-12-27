import { connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { connectFirestoreEmulator } from 'firebase/firestore';
connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
connectFirestoreEmulator(db,'127.0.0.1',8085);
(window as any).__t={up:(e:string)=>createUserWithEmailAndPassword(auth,e,'secreto1').then(r=>r.user.uid),in:(e:string)=>signInWithEmailAndPassword(auth,e,'secreto1').then(r=>r.user.uid),out:()=>signOut(auth)};
