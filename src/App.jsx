import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle,
  CreditCard,
  Home,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  Phone,
  Play,
  Send,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  User,
  UserMinus,
  UserPlus,
  Users,
  X
} from 'lucide-react';

import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc
} from 'firebase/firestore';

const parseFirebaseConfig = () => {
  const raw = import.meta.env.VITE_FIREBASE_CONFIG || window.__firebase_config;
  if (!raw) return null;
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
};

const firebaseConfig = parseFirebaseConfig();
const appId = import.meta.env.VITE_APP_ID || window.__app_id || 'default-app-id';
const SUPER_ADMIN_EMAIL = 'melemcassandra@gmail.com';

const firebaseApp = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;

const ACADEMY_COURSES = [
  {
    id: 'formation_contenu',
    title: 'Création de Contenu Pro au Smartphone',
    category: 'Coaching Privé à Domicile',
    image: 'https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&w=1000&q=80',
    description: "Maîtrisez le cadrage, l'éclairage et la prise de son pour des vidéos captivantes.",
    modalities: {
      duration: '3 jours de formation (3h / jour)',
      price: '150.000 FCFA',
      advance: 'Avance obligatoire de 40% (60.000 FCFA)',
      extra: '20.000 FCFA par jour supplémentaire'
    }
  },
  {
    id: 'formation_montage',
    title: 'Montage Vidéo Dynamique sur CapCut',
    category: 'Coaching Privé à Domicile',
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1000&q=80',
    description: 'Apprenez à monter des vidéos virales directement sur votre smartphone.',
    modalities: {
      duration: '3 jours de formation (3h / jour)',
      price: '150.000 FCFA',
      advance: 'Avance obligatoire de 40% (60.000 FCFA)',
      extra: '20.000 FCFA par jour supplémentaire'
    }
  }
];

export default function App() {
  const [view, setView] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeError, setNoticeError] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminTab, setAdminTab] = useState('messages');
  const [submissions, setSubmissions] = useState([]);
  const [adminList, setAdminList] = useState([]);

  const [leadForm, setLeadForm] = useState({
    name: '',
    email: '',
    phone: '',
    courseId: ACADEMY_COURSES[0].id,
    message: ''
  });

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const dataPath = useMemo(() => ['artifacts', appId, 'public', 'data'], []);

  useEffect(() => {
    if (!auth || !db) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && !currentUser.isAnonymous) {
        const adminDoc = await getDoc(doc(db, ...dataPath, 'admins', currentUser.email));
        if (adminDoc.exists() || currentUser.email === SUPER_ADMIN_EMAIL) {
          setIsAdmin(true);
          setIsSuperAdmin(currentUser.email === SUPER_ADMIN_EMAIL);
          if (view === 'login') setView('admin');
        } else {
          await signOut(auth);
          setNoticeError(true);
          setNotice('Accès non autorisé par la Super Admin.');
        }
      } else {
        setIsAdmin(false);
        setIsSuperAdmin(false);
        if (!currentUser) {
          signInAnonymously(auth).catch(() => {});
        }
      }
      setLoading(false);
    });

    return () => unsub();
  }, [dataPath, view]);

  useEffect(() => {
    if (!db || !isAdmin) return;
    const unsubSubmissions = onSnapshot(collection(db, ...dataPath, 'submissions'), (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setSubmissions(rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    });

    const unsubAdmins = onSnapshot(collection(db, ...dataPath, 'admins'), (snap) => {
      setAdminList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubSubmissions();
      unsubAdmins();
    };
  }, [dataPath, isAdmin]);

  const setFlash = (text, error = false) => {
    setNotice(text);
    setNoticeError(error);
    setTimeout(() => setNotice(''), 4200);
  };

  const submitLead = async (e) => {
    e.preventDefault();
    if (!leadForm.name || !leadForm.email || !leadForm.courseId) {
      return setFlash('Veuillez remplir les champs obligatoires.', true);
    }

    if (!db) {
      return setFlash('Mode démo: configurez Firebase pour recevoir les demandes.');
    }

    await addDoc(collection(db, ...dataPath, 'submissions'), {
      ...leadForm,
      createdAt: serverTimestamp(),
      status: 'new'
    });

    setLeadForm({ name: '', email: '', phone: '', courseId: ACADEMY_COURSES[0].id, message: '' });
    setFlash('Demande envoyée avec succès.');
  };

  const login = async (e) => {
    e.preventDefault();
    if (!auth) return setFlash('Firebase n’est pas configuré.', true);
    try {
      await signInWithEmailAndPassword(auth, loginForm.email, loginForm.password);
      setView('admin');
      setFlash('Connexion réussie.');
    } catch {
      try {
        await createUserWithEmailAndPassword(auth, loginForm.email, loginForm.password);
        setFlash('Compte créé et connecté.');
        setView('admin');
      } catch {
        setFlash('Échec de connexion.', true);
      }
    }
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setView('home');
  };

  const addAdmin = async () => {
    if (!isSuperAdmin || !db || !newAdminEmail) return;
    await setDoc(doc(db, ...dataPath, 'admins', newAdminEmail), {
      email: newAdminEmail,
      createdAt: serverTimestamp(),
      createdBy: user?.email
    });
    setNewAdminEmail('');
    setFlash('Admin ajouté.');
  };

  const removeAdmin = async (email) => {
    if (!isSuperAdmin || !db || email === SUPER_ADMIN_EMAIL) return;
    await deleteDoc(doc(db, ...dataPath, 'admins', email));
    setFlash('Admin supprimé.');
  };

  const removeSubmission = async (id) => {
    if (!db) return;
    await deleteDoc(doc(db, ...dataPath, 'submissions', id));
  };

  if (loading) {
    return (
      <main className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <Loader2 className="spin" /> Chargement...
      </main>
    );
  }

  return (
    <>
      <header className="header">
        <div className="container nav">
          <div className="brand">MEL Academy</div>
          <nav className="desktop">
            <button className="link" onClick={() => setView('home')}><Home size={16} /> Accueil</button>
            <button className="link" onClick={() => setView('formations')}><BookOpen size={16} /> Formations</button>
            <button className="link" onClick={() => setView('contact')}><Mail size={16} /> Contact</button>
            <button className="btn secondary" onClick={() => setView(isAdmin ? 'admin' : 'login')}>
              <ShieldCheck size={16} /> {isAdmin ? 'Admin' : 'Connexion'}
            </button>
          </nav>
          <button className="btn secondary" onClick={() => setMobileMenu((p) => !p)}>
            {mobileMenu ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <main>
        {(view === 'home' || view === 'formations' || view === 'contact') && (
          <>
            <section className="hero">
              <div className="container">
                <h1>Transformez votre smartphone en studio pro.</h1>
                <p>
                  Formations privées en création de contenu et montage vidéo. Apprenez vite, publiez mieux,
                  et développez votre activité avec des contenus qui convertissent.
                </p>
                <div style={{ display: 'flex', gap: '.7rem', flexWrap: 'wrap' }}>
                  <button className="btn primary" onClick={() => setView('formations')}><Play size={17} /> Voir les formations</button>
                  <button className="btn secondary" onClick={() => setView('contact')}><ArrowRight size={17} /> Réserver une place</button>
                </div>
              </div>
            </section>

            <section className="container" style={{ paddingTop: '2rem' }}>
              <h2>Catalogue des formations</h2>
              <div className="grid courses">
                {ACADEMY_COURSES.map((course) => (
                  <article key={course.id} className="card">
                    <img src={course.image} alt={course.title} />
                    <div className="content">
                      <span className="meta">{course.category}</span>
                      <h3>{course.title}</h3>
                      <p>{course.description}</p>
                      <p className="small"><Briefcase size={14} /> {course.modalities.duration}</p>
                      <p className="small"><CreditCard size={14} /> {course.modalities.price}</p>
                      <p className="small"><CheckCircle size={14} /> {course.modalities.advance}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="container">
              <div className="form-wrap">
                <h3>Réservation / Demande d'information</h3>
                <form onSubmit={submitLead}>
                  <label>Nom complet *</label>
                  <input value={leadForm.name} onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })} />
                  <label>Email *</label>
                  <input type="email" value={leadForm.email} onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })} />
                  <label>Téléphone</label>
                  <input value={leadForm.phone} onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })} />
                  <label>Formation *</label>
                  <select value={leadForm.courseId} onChange={(e) => setLeadForm({ ...leadForm, courseId: e.target.value })}>
                    {ACADEMY_COURSES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                  <label>Votre message</label>
                  <textarea rows="4" value={leadForm.message} onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })} />
                  <div style={{ marginTop: '1rem' }}>
                    <button className="btn primary" type="submit"><Send size={16} /> Envoyer</button>
                  </div>
                </form>
                {notice && <div className={`notice ${noticeError ? 'error' : ''}`}>{notice}</div>}
              </div>
            </section>
          </>
        )}

        {view === 'login' && (
          <section className="container" style={{ padding: '3rem 0' }}>
            <div className="form-wrap">
              <h3>Espace Admin</h3>
              <p className="small">Connectez-vous pour gérer les demandes.</p>
              <form onSubmit={login}>
                <label>Email</label>
                <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} />
                <label>Mot de passe</label>
                <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
                <div style={{ marginTop: '1rem' }}>
                  <button className="btn primary" type="submit"><Lock size={16} /> Se connecter</button>
                </div>
              </form>
              {notice && <div className={`notice ${noticeError ? 'error' : ''}`}>{notice}</div>}
            </div>
          </section>
        )}

        {view === 'admin' && isAdmin && (
          <section className="container" style={{ padding: '2rem 0 4rem' }}>
            <div className="row">
              <h2><Settings size={20} /> Dashboard Admin</h2>
              <button className="btn secondary" onClick={logout}><LogOut size={16} /> Déconnexion</button>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <button className="btn secondary" onClick={() => setAdminTab('messages')}><Inbox size={16} /> Messages</button>{' '}
              <button className="btn secondary" onClick={() => setAdminTab('team')}><Users size={16} /> Équipe</button>
            </div>

            {adminTab === 'messages' && (
              <div className="admin-list">
                {submissions.map((item) => (
                  <div key={item.id} className="item">
                    <div className="row">
                      <strong>{item.name}</strong>
                      <button className="btn secondary" onClick={() => removeSubmission(item.id)}><Trash2 size={14} /> Supprimer</button>
                    </div>
                    <div className="small"><Mail size={14} /> {item.email}</div>
                    <div className="small"><Phone size={14} /> {item.phone || 'N/A'}</div>
                    <div className="small"><Star size={14} /> {item.courseId}</div>
                    <p>{item.message || '—'}</p>
                  </div>
                ))}
                {submissions.length === 0 && <p className="small">Aucune demande pour le moment.</p>}
              </div>
            )}

            {adminTab === 'team' && (
              <div className="admin-list">
                {isSuperAdmin && (
                  <div className="item">
                    <h4>Ajouter un administrateur</h4>
                    <div className="row">
                      <input placeholder="email@domaine.com" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} />
                      <button className="btn primary" onClick={addAdmin}><UserPlus size={16} /> Ajouter</button>
                    </div>
                  </div>
                )}
                {adminList.map((admin) => (
                  <div key={admin.id} className="item row">
                    <span><User size={16} /> {admin.email}</span>
                    {isSuperAdmin && admin.email !== SUPER_ADMIN_EMAIL && (
                      <button className="btn secondary" onClick={() => removeAdmin(admin.email)}><UserMinus size={16} /> Retirer</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="container row">
          <div>
            <strong>MEL Academy</strong>
            <div className="small">Formation professionnelle en création de contenu mobile.</div>
          </div>
          <div className="small">
            <div><Mail size={14} /> contact@melacademy.com</div>
            <div><Phone size={14} /> +237 6 00 00 00 00</div>
          </div>
        </div>
      </footer>
    </>
  );
}
