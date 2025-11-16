
import React, { createContext, useReducer, useContext, ReactNode } from 'react';
import { User, PaymentRequest, Settings, CreditPackage, PaymentDetails } from '../types';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../config';

interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
  users: User[];
  payments: PaymentRequest[];
  settings: Settings;
}

type Action =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'ADD_PAYMENT_REQUEST'; payload: PaymentRequest }
  | { type: 'UPDATE_PAYMENT_STATUS'; payload: { id: string; status: 'approved' | 'rejected' } }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> }
  | { type: 'ADD_CREDIT_PACKAGE'; payload: CreditPackage }
  | { type: 'UPDATE_CREDIT_PACKAGE'; payload: CreditPackage }
  | { type: 'DELETE_CREDIT_PACKAGE'; payload: string }
  | { type: 'UPDATE_PAYMENT_DETAILS'; payload: Partial<PaymentDetails> };

const initialState: AppState = {
  currentUser: null,
  isAuthenticated: false,
  users: [
    {
      id: 'admin-user',
      name: 'Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      credits: 99999,
      role: 'admin',
      status: 'active',
    },
  ],
  payments: [],
  settings: {
    paymentDetails: {
      methodName: 'Bkash/Nagad',
      accountNumber: '01700000000',
      qrCodeUrl: 'https://i.ibb.co/6rC6vfb/placeholder-qr.png',
    },
    creditPackages: [
      { id: 'pkg1', name: 'Starter Pack', credits: 100, price: 50 },
      { id: 'pkg2', name: 'Pro Pack', credits: 500, price: 200 },
      { id: 'pkg3', name: 'Business Pack', credits: 2000, price: 750 },
    ],
  },
};

const stateReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, isAuthenticated: true, currentUser: action.payload };
    case 'LOGOUT':
      return { ...state, isAuthenticated: false, currentUser: null };
    case 'REGISTER':
      return { ...state, users: [...state.users, action.payload] };
    case 'UPDATE_USER': {
        const updatedUsers = state.users.map(user =>
            user.id === action.payload.id ? action.payload : user
        );
        const updatedCurrentUser = state.currentUser?.id === action.payload.id ? action.payload : state.currentUser;
        return { ...state, users: updatedUsers, currentUser: updatedCurrentUser };
    }
    case 'ADD_PAYMENT_REQUEST':
      return { ...state, payments: [...state.payments, action.payload] };
    case 'UPDATE_PAYMENT_STATUS': {
        const paymentToUpdate = state.payments.find(p => p.id === action.payload.id);
        if (!paymentToUpdate) return state;

        const updatedPayments = state.payments.map(p =>
            p.id === action.payload.id ? { ...p, status: action.payload.status } : p
        );

        if (action.payload.status === 'approved') {
            const userToCredit = state.users.find(u => u.id === paymentToUpdate.userId);
            const pkg = state.settings.creditPackages.find(p => p.id === paymentToUpdate.packageId);
            if (userToCredit && pkg) {
                const updatedUser = { ...userToCredit, credits: userToCredit.credits + pkg.credits };
                const updatedUsers = state.users.map(u => u.id === updatedUser.id ? updatedUser : u);
                const updatedCurrentUser = state.currentUser?.id === updatedUser.id ? updatedUser : state.currentUser;
                return { ...state, payments: updatedPayments, users: updatedUsers, currentUser: updatedCurrentUser };
            }
        }
        return { ...state, payments: updatedPayments };
    }
    case 'UPDATE_SETTINGS':
        return { ...state, settings: { ...state.settings, ...action.payload } };
    case 'ADD_CREDIT_PACKAGE':
        return { ...state, settings: { ...state.settings, creditPackages: [...state.settings.creditPackages, action.payload] } };
    case 'UPDATE_CREDIT_PACKAGE':
        return {
            ...state,
            settings: {
                ...state.settings,
                creditPackages: state.settings.creditPackages.map(p => p.id === action.payload.id ? action.payload : p)
            }
        };
    case 'DELETE_CREDIT_PACKAGE':
        return {
            ...state,
            settings: {
                ...state.settings,
                creditPackages: state.settings.creditPackages.filter(p => p.id !== action.payload)
            }
        };
    case 'UPDATE_PAYMENT_DETAILS':
        return { ...state, settings: { ...state.settings, paymentDetails: { ...state.settings.paymentDetails, ...action.payload } } };
    default:
      return state;
  }
};

const GlobalStateContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> }>({
  state: initialState,
  dispatch: () => null,
});

export const GlobalStateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(stateReducer, initialState);

  return (
    <GlobalStateContext.Provider value={{ state, dispatch }}>
      {children}
    </GlobalStateContext.Provider>
  );
};

export const useGlobalState = () => {
  const context = useContext(GlobalStateContext);
  if (!context) {
    throw new Error('useGlobalState must be used within a GlobalStateProvider');
  }
  const { state, dispatch } = context;
  return { ...state, dispatch };
};
