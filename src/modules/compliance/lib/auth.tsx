import type { Profile } from './types';
/** Browser-local client workspace, not a login or authorization service. */
const user: Profile = { id: 'u-client', full_name: 'Aarav Mehta', email: 'aarav@brightfoods.example', phone: '+91 90000 00001', role: 'client' };
export function useAuth() { return { user }; }
