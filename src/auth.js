import { jwtDecode } from 'jwt-decode';

const ID_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
const NAME_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

export function getCurrentUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = jwtDecode(token);
    return { id: Number(payload[ID_CLAIM]), name: payload[NAME_CLAIM], role: payload[ROLE_CLAIM] };
  } catch {
    return null;
  }
}