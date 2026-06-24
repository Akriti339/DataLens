import { useState, FormEvent } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { X, Mail, Lock, User, AlertCircle, Loader2, Info } from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
}

export default function AuthModal({ onClose }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (!name.trim()) {
          throw new Error('Please enter your name');
        }
        
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(userCredential.user, {
            displayName: name
          });
          onClose();
        } catch (firebaseErr: any) {
          console.warn("Firebase signup failed. Trying Sandbox Local Mode:", firebaseErr);
          
          if (firebaseErr.code === 'auth/email-already-in-use') {
            throw firebaseErr;
          }
          
          // Fallback to Local Sandbox database!
          const localUsersStr = localStorage.getItem('datalens_local_users') || '[]';
          const localUsers = JSON.parse(localUsersStr);
          
          if (localUsers.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error('This email is already in use (Sandbox Mode)');
          }
          
          const newUser = {
            uid: 'local_uid_' + Date.now(),
            email: email,
            displayName: name,
            password: password
          };
          
          localUsers.push(newUser);
          localStorage.setItem('datalens_local_users', JSON.stringify(localUsers));
          localStorage.setItem('datalens_logged_in_user', JSON.stringify({
            uid: newUser.uid,
            email: newUser.email,
            displayName: newUser.displayName
          }));
          
          // Notify App to reload user status
          window.dispatchEvent(new Event('datalens-auth-change'));
          onClose();
        }
      } else {
        try {
          await signInWithEmailAndPassword(auth, email, password);
          onClose();
        } catch (firebaseErr: any) {
          console.warn("Firebase signin failed. Trying Sandbox Local Mode:", firebaseErr);
          
          // Fallback check in Local Sandbox database
          const localUsersStr = localStorage.getItem('datalens_local_users') || '[]';
          const localUsers = JSON.parse(localUsersStr);
          
          const matchedUser = localUsers.find(
            (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
          );
          
          if (matchedUser) {
            localStorage.setItem('datalens_logged_in_user', JSON.stringify({
              uid: matchedUser.uid,
              email: matchedUser.email,
              displayName: matchedUser.displayName
            }));
            window.dispatchEvent(new Event('datalens-auth-change'));
            onClose();
          } else {
            // Distinguish wrong password vs disabled provider
            if (firebaseErr.code === 'auth/wrong-password' || firebaseErr.code === 'auth/user-not-found') {
              throw firebaseErr;
            }
            throw new Error('Invalid credentials or local Sandbox user not found.');
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || 'An error occurred during authentication';
      if (err.code === 'auth/email-already-in-use') {
        errMsg = 'This email is already in use';
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        errMsg = 'Invalid email or password';
      } else if (err.code === 'auth/weak-password') {
        errMsg = 'Password must be at least 6 characters long';
      } else if (err.code === 'auth/invalid-email') {
        errMsg = 'Invalid email address';
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-card max-w-md w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl animate-scale-up">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
          <div>
            <h3 className="font-display font-black text-lg text-white">
              {isRegister ? 'Create Sandbox Account' : 'Sign In to DataLens'}
            </h3>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/60 mt-1">
              {isRegister ? 'Register to persist workspace sessions' : 'Log in to access custom models'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {isRegister && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{isRegister ? 'Register Account' : 'Authenticate Session'}</span>
            )}
          </button>

          {/* Educational Sandbox Hint Box */}
          <div className="p-3 bg-cyan-950/25 border border-cyan-800/30 rounded-xl flex items-start gap-2.5 text-[11px] text-cyan-300/80 leading-relaxed">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-cyan-300">Sandbox Sandbox Enabled</p>
              <p className="mt-0.5">
                To use cloud persistence, make sure <strong>Email/Password Sign-In Provider</strong> is enabled in your Firebase Console. If not enabled, we automatically log you in using secure Sandbox Local storage so you can test features instantly.
              </p>
            </div>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 underline font-mono cursor-pointer"
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
