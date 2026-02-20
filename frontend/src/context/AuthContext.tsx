import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
    name: string;
    role: 'citizen' | 'admin' | 'department';
}

interface AuthContextType {
    user: User | null;
    login: (token: string, userData: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        // Check for saved user on load
        const savedUser = localStorage.getItem('sccms_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                console.error('Failed to parse user session');
            }
        }
    }, []);

    const login = (token: string, userData: User) => {
        localStorage.setItem('sccms_token', token);
        localStorage.setItem('sccms_user', JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('sccms_token');
        localStorage.removeItem('sccms_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
