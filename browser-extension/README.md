# Saemi Unproductive Limit Extension

- Load this folder as an unpacked extension in Chrome/Brave and make sure it is switched **on** in `chrome://extensions`.
- Make sure you are logged into Saemi (`/personal/dashboard`) in the same browser so the session cookie is sent to `https://www.samuelbaumgartner.ch/api/limits/status`.
- The daily Instagram + YouTube allowance (phone + laptop combined) normally unlocks over the day: 30 min from midnight, +45 min at 12:00, +45 min at 19:00 (2h total). A different allowance for one day (e.g. 6 h) can be set in the Goals tab on the website; it is available at once and applies to the phone too. Once the currently unlocked amount is used up:
  - every navigation to YouTube or Instagram is stopped before it loads and shows a "Limit reached" page. This covers typed URLs, links, redirects and short links (`youtube.com`, `youtu.be`, `yt.be`, `youtube-nocookie.com`, `youtubekids.com`, `instagram.com`, `instagr.am`, `ig.me`, all subdomains);
  - tabs that are already open on those sites are switched to the same page;
  - YouTube/Instagram embeds on other sites are blocked.
- On the "Limit reached" page, holding the button for 1 minute adds 15 extra minutes for today (`POST /api/limits/extra`, only accepted while blocked) and sends you back to the page you tried to open. Extras count for phone and laptop alike.
- The block is lifted within a minute after the next unlock (12:00, 19:00, midnight).
- Status is cached: every 30s–5 min depending on how much time is left, 10 min once over, but never past the next unlock. A 1-minute alarm keeps the block in sync.

Reload the extension in `chrome://extensions` after updates.
- If the icon shows a red **!**, the extension cannot read your limit (usually: logged out of Saemi in this browser) and is **not blocking**. Hover the icon for the reason, then log in again.
- Laptop time only counts if TimeChecker is running and syncing on that computer; the extension itself does not measure time.
