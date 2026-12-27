# HYRAM GOLF social sign-in release gate

Target: customer login (not OWNER login). Do not enable any provider until its live configuration and end-to-end tests pass.

## Setup
- Supabase project: https://supabase.com/dashboard/project/ekjbssnlurwriomgqlgw/auth/providers
- Kakao and Google: register an OAuth application at https://developers.kakao.com/ and https://console.cloud.google.com/ respectively. Register the exact callback shown in Supabase (normally https://ekjbssnlurwriomgqlgw.supabase.co/auth/v1/callback). Enter client credentials only in the provider dashboard/Supabase, never in Git.
- NAVER: https://developers.naver.com/apps/ ; create a custom OAuth2 provider identifier custom:naver in Supabase. Verify callback shown by Supabase, provider response shape (including nested profile and stable identifier), required consent scopes and email verification semantics. Do not enable until supported profile mapping and real login confirmed.
- Supabase URL configuration: allow exact HTTPS URLs https://hyramgolf.kr/member-login.html and https://www.hyramgolf.kr/member-login.html if both hosts serve the site; use canonical site URL. No broad wildcard.
- Public social flags default false. Set individually only after provider config, callback, and staging E2E pass. Review current SDK support for custom providers.
- Dedicated customer PKCE session storage; existing member sessions may require signing in again. OWNER login and existing client unchanged.
- Test: new and returning account; cancel; missing email; verified email; logout; expired session; reservation ownership; no customer access to OWNER; mobile/desktop; consent/processing notice. Review Supabase authentication rate limits, leakage protection and personal information processing/overseas transfer.
- Do not publish before release gate passes.
