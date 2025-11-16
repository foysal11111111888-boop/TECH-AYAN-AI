
import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import toast from 'react-hot-toast';
import { APP_NAME } from '../config';
import { EyeIcon, EyeOffIcon, PaletteIcon } from '../components/icons';
// Fix: Import the User type to resolve a TypeScript error.
import { User } from '../types';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
      <div className="w-full max-w-md mx-auto bg-gray-800 rounded-2xl shadow-lg p-8 space-y-6">
        <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center gap-2">
                <PaletteIcon className="h-10 w-10 text-brand-400" />
                <h1 className="text-3xl font-extrabold text-white tracking-tight">{APP_NAME}</h1>
            </div>
            <p className="text-gray-400">Welcome! Please {isLogin ? 'log in' : 'sign up'} to continue.</p>
        </div>
        
        <div className="flex bg-gray-700 p-1 rounded-lg">
          <button
            onClick={() => setIsLogin(true)}
            className={`w-1/2 py-2.5 rounded-md text-sm font-medium transition ${isLogin ? 'bg-brand-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`w-1/2 py-2.5 rounded-md text-sm font-medium transition ${!isLogin ? 'bg-brand-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
          >
            Sign Up
          </button>
        </div>

        {isLogin ? <LoginForm /> : <SignUpForm />}
      </div>
    </div>
  );
};

const LoginForm: React.FC = () => {
    const { users, dispatch } = useGlobalState();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error('Please fill in all fields.');
            return;
        }

        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            if (user.status === 'blocked') {
                toast.error('Your account has been blocked. Please contact support.');
                return;
            }
            toast.success(`Welcome back, ${user.name}!`);
            dispatch({ type: 'LOGIN', payload: user });
        } else {
            toast.error('Invalid email or password.');
        }
    };

    return (
        <form onSubmit={handleLogin} className="space-y-4">
            <Input id="email" type="email" label="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <Input id="password" type={showPassword ? "text" : "password"} label="Password" value={password} onChange={e => setPassword(e.target.value)} icon={showPassword ? <EyeOffIcon/> : <EyeIcon/>} onIconClick={() => setShowPassword(!showPassword)} />
            <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300">
                Log In
            </button>
        </form>
    );
};

const SignUpForm: React.FC = () => {
    const { users, dispatch } = useGlobalState();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSignUp = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password) {
            toast.error('Please fill in all fields.');
            return;
        }
        if (users.some(u => u.email === email)) {
            toast.error('An account with this email already exists.');
            return;
        }

        const newUser: User = {
            id: `user-${Date.now()}`,
            name,
            email,
            password,
            credits: 10,
            role: 'user',
            status: 'active'
        };

        dispatch({ type: 'REGISTER', payload: newUser });
        dispatch({ type: 'LOGIN', payload: newUser });
        toast.success('Account created successfully! You have 10 free credits.');
    };

    return (
        <form onSubmit={handleSignUp} className="space-y-4">
            <Input id="name" type="text" label="Name" value={name} onChange={e => setName(e.target.value)} />
            <Input id="signup-email" type="email" label="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <Input id="signup-password" type={showPassword ? "text" : "password"} label="Password" value={password} onChange={e => setPassword(e.target.value)} icon={showPassword ? <EyeOffIcon/> : <EyeIcon/>} onIconClick={() => setShowPassword(!showPassword)}/>
            <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300">
                Sign Up
            </button>
        </form>
    );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    id: string;
    label: string;
    icon?: React.ReactNode;
    onIconClick?: () => void;
}

const Input: React.FC<InputProps> = ({ id, label, icon, onIconClick, ...props }) => {
    return (
        <div>
            <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-300">{label}</label>
            <div className="relative">
                <input
                    id={id}
                    className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block w-full p-2.5"
                    {...props}
                />
                {icon && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <button type="button" onClick={onIconClick} className="text-gray-400 hover:text-gray-200">
                            {icon}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AuthPage;