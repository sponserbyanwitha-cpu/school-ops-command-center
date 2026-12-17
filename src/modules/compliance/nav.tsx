import { useEffect, type ReactNode } from 'react';
import { Link as RouterLink, Outlet, useLocation as useRouterLocation, useNavigate as useRouterNavigate, useParams as useRouterParams } from '@tanstack/react-router';
export { Outlet };
function destination(value:string) {
  const url = new URL(value,'https://local.invalid');
  const path = url.pathname;
  if(path.startsWith('/compliance/requests/')) return {to:'/compliance/requests/$id' as const,params:{id:path.slice('/compliance/requests/'.length)}};
  const to = path === '/compliance/onboarding' ? '/compliance/onboarding' : path === '/compliance/profile' ? '/compliance/profile' : path === '/compliance/notifications' ? '/compliance/notifications' : path === '/compliance/requests' ? '/compliance/requests' : '/compliance';
  return {to,search:{new:url.searchParams.get('new') === '1' ? '1' : undefined}};
}
export function Link({to,children,...props}:{to:string;children?:ReactNode;className?:string;style?:React.CSSProperties;title?:string;'aria-label'?:string}) { return <RouterLink {...destination(to)} {...props}>{children}</RouterLink>; }
export function useNavigate() { const navigate=useRouterNavigate(); return (to:string) => { void navigate(destination(to)); }; }
export function Navigate({to}:{to:string;replace?:boolean}) { const navigate=useRouterNavigate(); useEffect(() => {void navigate({...destination(to),replace:true});},[to,navigate]); return null; }
export function useLocation() { const location=useRouterLocation(); return {pathname:location.pathname,search:location.searchStr}; }
export function useParams() { return useRouterParams({strict:false}); }
