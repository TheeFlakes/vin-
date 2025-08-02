// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			user: {
				id: string;
				name?: string;
				username?: string;
				email?: string;
				role?: string;
			} | null;
			pb: any; // PocketBase instance
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
