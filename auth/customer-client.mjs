import {supabaseUrl,publishableKey} from './site-config.mjs';
let shared;
export function getClient(){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(supabaseUrl)||!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(publishableKey))return Promise.reject(new Error('HYRAM_AUTH_UNCONFIGURED'));
 if(!shared)shared=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm').then(({createClient})=>createClient(supabaseUrl,publishableKey,{auth:{detectSessionInUrl:true,autoRefreshToken:true,persistSession:true,flowType:'pkce',storageKey:'hyram-customer-auth-v2'}}));
 return shared;
}
