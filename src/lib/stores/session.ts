import { writable } from 'svelte/store';
import { pb } from '../pocketbase.js';

interface SessionData {
    id: string;
    name?: string;
    username?: string;
    email?: string;
    role?: string;
}

function createSessionStore() {
    let initial: SessionData | null = null;
    
    // Check if we're in the browser
    if (typeof window !== 'undefined') {
        // First check if PocketBase has a valid session
        if (pb.authStore.isValid && pb.authStore.model) {
            initial = {
                id: pb.authStore.model.id,
                name: pb.authStore.model.name,
                username: pb.authStore.model.username,
                email: pb.authStore.model.email,
                role: pb.authStore.model.role
            };
        } else {
            // Fall back to localStorage if PocketBase doesn't have a session
            const stored = localStorage.getItem('session');
            initial = stored ? JSON.parse(stored) : null;
        }
    }
    
    const { subscribe, set } = writable<SessionData | null>(initial);

    return {
        subscribe,
        set: (value: SessionData | null) => {
            if (typeof localStorage !== 'undefined') {
                if (value) {
                    localStorage.setItem('session', JSON.stringify(value));
                } else {
                    localStorage.removeItem('session');
                }
            }
            set(value);
        },
        clear: () => {
            if (typeof localStorage !== 'undefined') {
                localStorage.removeItem('session');
            }
            set(null);
        },
        getUser: () => {
            return pb.authStore.model;
        },
        syncWithServer: () => {
            // Sync the store with the current PocketBase auth state
            if (pb.authStore.isValid && pb.authStore.model) {
                const userData = {
                    id: pb.authStore.model.id,
                    name: pb.authStore.model.name,
                    username: pb.authStore.model.username,
                    email: pb.authStore.model.email,
                    role: pb.authStore.model.role
                };
                set(userData);
                return userData;
            } else {
                set(null);
                return null;
            }
        },
        logout: async () => {
            try {
                pb.authStore.clear();
                if (typeof localStorage !== 'undefined') {
                    localStorage.removeItem('session');
                }
                set(null);
                return { success: true };
            } catch (error) {
                console.error('Logout error:', error);
                return { success: false, error: error && (error as any).message ? (error as any).message : 'Unknown error' };
            }
        }
    };
}

export const session = createSessionStore(); 