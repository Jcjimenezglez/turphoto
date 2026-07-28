# Tier 2 SaaS Directory Submission Results - Shoturo

**Date:** 2026-07-28  
**Product:** Shoturo (https://shoturo.com)  
**Target:** 9 Tier 2 SaaS Directories  

## Summary

**Attempted:** 9/9 directories  
**Successful:** 0/9 directories  
**Blocked:** 9/9 directories  

## Results Table

| # | Directory | URL Attempted | Status | Blocker Type | Notes |
|---|-----------|---------------|--------|--------------|-------|
| 1 | AlternativeTo | https://alternativeto.net/software/_/add/ | ❌ Blocked | CAPTCHA | Cloudflare CAPTCHA challenge appeared immediately |
| 2 | SaaSHub | https://saashub.com/submit | ❌ Blocked | Validation Error | Form loaded, URL entered, validation failed: "We couldn't open the URL you provided" |
| 3 | SourceForge | https://sourceforge.net | ❌ Blocked | CAPTCHA | Cloudflare CAPTCHA challenge appeared immediately |
| 4 | Slashdot | https://slashdot.org/submission | ❌ Blocked | Broken Redirect | Redirected to aitrendytools.com instead of Slashdot submission form |
| 5 | F6S | https://www.f6s.com/company/create | ❌ Blocked | Login Required | Showed existing company profile, requires sign-in |
| 6 | Startup Stash | https://startupstash.com/submit | ❌ Blocked | Broken Redirect | Redirected to rundown.ai instead of Startup Stash |
| 7 | SideProjectors | https://www.sideprojectors.com/project/new | ❌ Blocked | Login Required | Submit button redirected to login page |
| 8 | G2 | https://my.g2.com/sellers/welcome | ❌ Blocked | Login Required | Requires authentication for seller tools |
| 9 | Capterra | https://www.capterra.com/vendors | ❌ Blocked | CAPTCHA | Cloudflare CAPTCHA challenge appeared immediately |

## Blocker Analysis

### CAPTCHA Protection (4 directories)
- **AlternativeTo**, **SourceForge**, **Capterra** - Cloudflare CAPTCHA challenges
- Cannot be bypassed without manual human verification

### Login/Authentication Required (3 directories)
- **F6S**, **SideProjectors**, **G2** - All require user accounts and authentication
- Cannot submit without creating accounts and logging in

### Technical/Validation Issues (1 directory)
- **SaaSHub** - Form validation error: "We couldn't open the URL you provided"
- Suggests their system cannot access shoturo.com or has strict validation rules

### Broken/Incorrect URLs (2 directories)
- **Slashdot** - Redirected to aitrendytools.com (paid directory service)
- **Startup Stash** - Redirected to rundown.ai submission page
- Actual submission forms could not be located

## Conclusion

All 9 Tier 2 SaaS directories were attempted but none could be completed due to systematic blockers:
- **44%** blocked by CAPTCHA challenges (cannot bypass per handoff rules)
- **33%** blocked by login requirements (no account creation per handoff rules)
- **11%** blocked by technical validation errors
- **22%** blocked by broken/redirected URLs

**Recommendation:** These directories require either:
1. Manual human submission (for CAPTCHA sites)
2. Account creation and authentication (for login-required sites)
3. Direct contact with directory operators (for technical issues)
4. Alternative submission URLs or methods (for broken redirects)

Automated browser-based submission without CAPTCHA solving or authentication is not feasible for this set of directories.
