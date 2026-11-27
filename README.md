<div align="center">

<img src="docs/banner.svg" alt="IG Cleaner: unfollow the accounts that don't follow you back" width="100%">

<br><br>

[![License: MIT](https://img.shields.io/badge/license-MIT-ECFF0C?style=for-the-badge&labelColor=0b0c10)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/manifest-V3-ECFF0C?style=for-the-badge&labelColor=0b0c10)](manifest.json)
[![Edge and Chrome](https://img.shields.io/badge/Edge%20%C2%B7%20Chrome-supported-ECFF0C?style=for-the-badge&labelColor=0b0c10)](#install)
[![Version](https://img.shields.io/badge/version-1.3.0-ECFF0C?style=for-the-badge&labelColor=0b0c10)](manifest.json)
[![Made by Devleck](https://img.shields.io/badge/made%20by-Devleck-ECFF0C?style=for-the-badge&labelColor=0b0c10)](https://www.devleck.com)

**English** &nbsp;·&nbsp; [Español](README.es.md)

[Install](#install) &nbsp;·&nbsp; [How to use it](#how-to-use-it) &nbsp;·&nbsp; [Safety](#safety) &nbsp;·&nbsp; [FAQ](#faq) &nbsp;·&nbsp; [Development](#development)

</div>

<br>

<p align="center">
  <img src="docs/showcase.png" alt="IG Cleaner panel: list of accounts, progress view and dark mode" width="100%">
</p>

## What it is

IG Cleaner is a browser extension for Edge and Chrome. It reads who you follow and who follows you, shows you the accounts that don't follow you back, and lets you unfollow the ones you pick. It does the unfollowing slowly, one account at a time, from your own Instagram tab.

There's no server, no login form and no API key. It works with the session you already have open on instagram.com, and everything it remembers stays in your browser.

## Why not just unfollow everyone who doesn't follow back?

Because most people can't. You probably follow artists, brands, friends with private accounts, people you admire. Plenty of them will never follow you back, and that's fine. The tools that wipe the whole list in one go are useless for that, and they're also the fastest way to get your account flagged.

This one is built around choosing. It gives you filters to hide the obvious keepers, flags the accounts that look like inactive or throwaway profiles, and never touches anything you didn't select.

## What you get

| | |
|---|---|
| **A list you control** | Everyone you follow who doesn't follow back, with filters for verified, private, public, ghost accounts and people who recently unfollowed you. Search by name or username. |
| **Suggestions, not decisions** | Accounts that look like regular people (private, few followers, no posts) float to the top. One click selects them, and you still confirm before anything happens. |
| **Protect list** | Mark the accounts you want to keep and they never show up again. Export and import the list as JSON. Optionally protect any account above a follower count automatically. |
| **Slow on purpose** | One account at a time with random delays and longer breaks. Three speed presets or your own numbers. |
| **Hard limits** | A daily cap that survives page reloads, and a forced cooldown if Instagram pushes back. |
| **Every action verified** | An unfollow only counts if Instagram confirms you no longer follow that exact account. Anything odd stops the run. |
| **Undo** | The History tab can follow people back, in bulk, with the same pauses. |
| **Change tracking** | Each scan is compared with the last one, so you can see who unfollowed you and who started following you. |
| **Built-in check-up** | A read-only connection test that tells you what works and what doesn't before you start. |
| **English and Spanish** | Follows Instagram's language, or pick one. Light and dark themes follow your system. |

## Screenshots

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/list.png" alt="Account list with suggestions"><br><sub><b>The list.</b> Filters, suggestions, ghost accounts.</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/confirm.png" alt="Confirmation dialog"><br><sub><b>Confirm first.</b> Speed, time estimate and today's limit.</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/running.png" alt="Run in progress"><br><sub><b>Running.</b> Pauses, progress and a live log.</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/changes.png" alt="Changes tab"><br><sub><b>Changes.</b> Who left, who arrived.</sub></td>
    <td align="center"><img src="docs/screenshots/settings.png" alt="Connection test"><br><sub><b>Test connection.</b> Read-only check-up.</sub></td>
    <td align="center"><img src="docs/screenshots/list-dark.png" alt="Dark theme"><br><sub><b>Dark theme.</b> Follows your system.</sub></td>
  </tr>
</table>

<sub>Screenshots use made-up names from the project's simulated test page. No real accounts are shown.</sub>

## Install

You need Microsoft Edge, or Google Chrome 111 or newer. There's nothing to build.

1. **Get the files.** Either [download the ZIP](https://github.com/Kin9Zeus/ig-cleaner-extension/archive/refs/heads/main.zip) and unzip it somewhere you'll keep it, or clone the repo:
   ```bash
   git clone https://github.com/Kin9Zeus/ig-cleaner-extension.git
   ```
   Don't delete the folder afterwards. The browser reads the extension straight from it.
2. **Open the extensions page.** Type `edge://extensions` in Edge, or `chrome://extensions` in Chrome.
3. **Turn on Developer mode.** It's the switch in the lower left corner in Edge and in the top right in Chrome.
4. **Load the extension.** Click **Load unpacked** and choose the folder that contains `manifest.json`.
5. **Open Instagram.** Go to [instagram.com](https://www.instagram.com), log in, and press `F5`. A pink **Not following back** button appears in the bottom right corner.

> **Heads up:** extensions loaded this way show a "developer mode extensions" notice when the browser starts. That's normal, and it goes away if you remove the extension.

I developed and tested it on Edge. Chrome uses the same engine and the same steps, so it should behave the same, but if something is off on Chrome, please open an issue.

**Updating:** replace the files (or `git pull`), click **Reload** on the extension's card in the extensions page, then press `F5` on Instagram.

## How to use it

### 1. Scan

Click the pink button, then **Scan now**. The extension reads your *following* and *followers* lists, a page at a time with short pauses. It only reads. Expect a few minutes if you follow a few thousand accounts.

When it finishes, check that the **Following** and **Followers** numbers match your profile. If they're way off, scan again.

### 2. Run the connection test (first time only)

Open **Settings → Test connection → Test now**. It makes two or three read-only requests and checks the session, the lists, the verification step and the page credentials. Green ticks mean you're good. Yellow marks are fine for a first run (they usually mean the extension hasn't learned Instagram's current unfollow route yet, and will fall back to known ones).

### 3. Narrow the list down

In the **Not following you** tab:

- **Hide verified** is on by default. Blue-badge accounts are usually celebrities and brands.
- **Private** is a good filter for people you know in real life.
- **Analyze view** looks up the profiles in your current view (up to 40 per click, one at a time) so the extension can see follower counts and posts. That's what powers the **Ghosts** filter and sharper suggestions.
- **Unfollowed me** shows accounts that followed you in an earlier scan and don't anymore. Those are the most likely to be intentional.
- **Info** on a row looks up a single account.
- **Protect** hides an account permanently. Do this for everyone you want to keep.

### 4. Select

Tick accounts by hand, use **Suggested (N)** to pick the likely candidates, or **Select view** for everything currently shown. Use **Export** if you want a CSV of the selection before you do anything.

### 5. Try one account first

Select **one** account you really want to drop, press **Unfollow (1)**, confirm, and then open that profile on Instagram to see it worked. This takes a minute and tells you the setup is good.

### 6. Run a small batch

Select 20 or 30 accounts and start. You'll see a countdown to the next one, a progress bar and a log. You can **Pause** or **Stop** whenever you want. Keep the Instagram tab open (it can be in the background).

If the run is interrupted (you close the tab, the session ends, the daily limit hits), the remaining accounts are saved and a **Resume** button shows up next time.

### 7. Undo mistakes

Open **History**, tick the accounts you want back and press **Follow again**. They're followed with the same pauses and limits, and added to your protect list so they don't come back into the unfollow list. Private accounts get a follow request.

### 8. Keep an eye on who leaves

The **Changes** tab compares every scan with the previous one: who unfollowed you and who started following you. Someone listed as "unfollowed you" may have also blocked you or deactivated their account, and there's no way to tell the difference from the outside.

## Speed presets

Pick one in **Settings → Speed**, or set your own numbers.

| Preset | Pause between accounts | Longer break | Max per session |
|---|---|---|---|
| **Safe** (default) | 30–60 s | 5–8 min every 10 accounts | 80 |
| **Normal** | 15–30 s | 3–5 min every 15 accounts | 150 |
| **Fast** | 6–12 s | 2–3 min every 20 accounts | 200 |
| **Custom** | your numbers | your numbers | your number |

Fast is there if you want it, but it's the one that gets accounts flagged. Stay on Safe unless you have a reason not to.

## Safety

Instagram limits how quickly accounts can follow and unfollow, and it doesn't publish the numbers. These are the guardrails built into the extension:

- **One at a time**, with random delays and longer breaks.
- **Daily limit.** 150 actions in a rolling 24 hours by default (adjustable up to 400). Unfollows and follow-backs both count. The counter is saved, so closing the tab or reloading doesn't reset it, and neither does clearing the extension's data.
- **Forced cooldown.** If Instagram answers with a rate limit (HTTP 429) the extension stops and won't resume for 12 hours. For an action block it's 24 hours. This also survives reloads. You can override it in Settings, with a warning, but you shouldn't.
- **Verification on every action.** Instagram sometimes replies "OK" and does nothing. After each unfollow the extension checks that you really stopped following that specific account. If it can't confirm, or the answer is for a different account, the run stops.
- **Stops on anything unusual.** Login prompts, identity checks, unexpected responses and three errors in a row all end the run with a message explaining why.
- **You approve everything.** Nothing is unfollowed unless you selected it and confirmed the dialog.

Still, treat this as something that can get your account limited. Mass unfollowing is against the spirit of Instagram's rules on automation. A temporary action block is the most likely consequence, and it can last hours or days. A reasonable routine is a batch of 20 to 30 on Safe speed, no more than 100 to 150 a day, and no other automation running on the account.

## Privacy

- It runs in your own Instagram tab, using the session that tab already has.
- It never asks for your password and never stores it.
- It doesn't talk to any server except instagram.com. No analytics, no tracking, no remote code.
- The manifest requests no browser permissions. The scripts only run on `https://www.instagram.com/*`.
- What it remembers (scan results, protect list, history, settings) lives in your browser's `localStorage`, separated per Instagram account. **Settings → Data → Delete saved data** wipes it.
- Short-lived page credentials are used when needed and are never stored.

## How it works

Instagram's website talks to its own internal endpoints, and the extension uses those same endpoints from inside your tab. Listing followers and following is a plain request. Unfollowing is a GraphQL mutation whose details Instagram changes from time to time, so the extension doesn't hardcode it. A small observer watches what the page itself sends when *you* unfollow someone by hand once, and copies that shape (without tokens), then fills in fresh credentials for each request.

Because those endpoints are internal and unofficial, they can change without notice. When that happens the symptom is an "unexpected response" error. The fix takes a minute: open **Settings → Fix → Detect** after unfollowing one account by hand, as the instructions there say.

## Troubleshooting

| What you see | What to do |
|---|---|
| No pink button on Instagram | Make sure you're logged in on `www.instagram.com`, the extension is enabled, and you pressed `F5` after installing or reloading it. |
| "Instagram replied with something unexpected" | Go to **Settings → Fix**, unfollow one account by hand on Instagram, press **Detect**, then try again. |
| "I couldn't get the page credentials" | Reload Instagram with `F5`, wait a few seconds, resume. |
| "Instagram says you did it, but you still follow them" | The extension stopped on purpose. Run **Settings → Fix → Copy diagnostics** and use the result in a bug report. |
| Follow again doesn't work | Follow one account by hand, then **Settings → Fix → Detect follow**. |
| It stopped and won't resume | Check the red banner at the top of the panel: it's either the daily limit or a cooldown, with the time it ends. |
| Counts look wrong after a scan | Scan again. Instagram occasionally returns incomplete lists. |

The **Copy diagnostics** button produces a report with no cookies, tokens or usernames in it, which is safe to paste into an issue.

## FAQ

<details>
<summary><b>Will Instagram ban my account?</b></summary>
<br>
Nobody can promise it won't. What the extension does is keep you far from the pace that usually triggers limits: slow, capped per day, stops at the first warning. The realistic risk is a temporary action block, not a ban, and it mostly shows up when people crank the speed up or run other tools at the same time.
</details>

<details>
<summary><b>Does Instagram tell people when I unfollow them?</b></summary>
<br>
No. Unfollowing doesn't send a notification. They might notice later if they check.
</details>

<details>
<summary><b>Does it work on my phone?</b></summary>
<br>
No. It's a desktop browser extension. Mobile browsers don't run Edge or Chrome extensions the same way, and the Instagram app is a different thing entirely.
</details>

<details>
<summary><b>What about Firefox?</b></summary>
<br>
Not yet. Firefox handles the page-level scripts a bit differently, so it needs its own manifest and testing. It's on the wish list.
</details>

<details>
<summary><b>I use two-factor authentication. Is that a problem?</b></summary>
<br>
No. The extension never logs in. It uses the session you already have.
</details>

<details>
<summary><b>I have more than one Instagram account.</b></summary>
<br>
Works fine. Data is stored separately for each account, so scans, protect lists and history don't mix. The limits are per account too.
</details>

<details>
<summary><b>How does it decide what's a "suggested" account?</b></summary>
<br>
A simple score. Private accounts, a default or missing photo, very small follower counts, zero posts and people who used to follow you and stopped all push an account up. Verified accounts and accounts with thousands of followers push it down. If you ran <b>Analyze view</b> the score uses real follower and post counts. It's only a sort order and a shortcut for selecting. You decide.
</details>

<details>
<summary><b>What counts as a "ghost" account?</b></summary>
<br>
An account with no posts that also has either no profile photo or fewer than 50 followers. Use <b>Analyze view</b> first, since the extension needs the profile numbers to tell.
</details>

<details>
<summary><b>Can I back up my protect list?</b></summary>
<br>
Yes. In the <b>Protected</b> tab there are Export and Import buttons that read and write a JSON file.
</details>

<details>
<summary><b>How do I uninstall it and remove my data?</b></summary>
<br>
First use <b>Settings → Data → Delete saved data</b> if you want the stored data gone, then remove the extension from the extensions page. The daily counter and cooldown are kept on purpose when you delete data, so they can't be used to skip the safety limits.
</details>

## Development

The project is plain JavaScript with no build step and no dependencies at runtime.

```
manifest.json        Extension manifest (MV3)
src/
  sniffer.js         Watches the page's own requests so unfollow can be learned
  config.js          Endpoints, presets and limits: the Instagram-dependent bits
  i18n.js            English / Spanish
  assets.js          Embedded brand images (generated)
  store.js           localStorage wrapper, per account
  guard.js           Daily limit and cooldown
  api.js             Requests, pagination, learning, verification, self-test
  runner.js          Serial executor with pauses and limits
  ui.js              The panel (Shadow DOM, no innerHTML)
  main.js            Boot
test/
  test.html          Simulated Instagram for testing without touching an account
  demo.js            Scripted scenes used for the screenshots
  serve.py           Local no-cache server
tools/
  build.py           Builds dist/ig-cleaner-v<version>.zip
  make_brand.py      Generates icons and embedded logos from assets/devleck-logo.png
  shots.py           Renders the README screenshots with headless Edge or Chrome
  make_docs_art.py   Builds the banner, showcase and social preview
icons/               Extension icons (generated)
assets/              The original Devleck logo the artwork is built from
docs/                README images
```

### Run the simulated test page

```bash
python test/serve.py
```

Open <http://localhost:8765/test/test.html>. It fakes Instagram with 120 followed accounts and 70 followers, so you can try everything safely. Handy URL parameters:

| Parameter | Effect |
|---|---|
| `?fail=429@5` | A rate limit on the 5th unfollow (also `feedback@N`, `html@N`, `item@N`) |
| `?noop=1` | Instagram "succeeds" without doing anything (tests the verification) |
| `?route=gql` | Unfollow only works through the learned GraphQL route |
| `?follow=html` | The follow route is missing, so it has to be learned |
| `?lang=en` or `?lang=es` | Interface language |
| `?scale=0.01` | Speeds up all waits |
| `?demo=list` | Realistic names and a scripted scene (`list`, `confirm`, `running`, `changes`, `settings`) |

The test page loads the scripts with a cache buster, so you always see the latest code.

### Build a ZIP

```bash
python tools/build.py
```

### Translations

The interface text in the code is written in Spanish and acts as the translation key. `src/i18n.js` maps each Spanish string to English, with patterns for messages that contain numbers or names. Anything it doesn't recognize is shown in Spanish, so a missing translation never breaks the UI. To add a language, add a dictionary and its patterns there.

### Regenerating images

`python tools/make_brand.py` recreates the icons and `src/assets.js` from `assets/devleck-logo.png`. `python tools/shots.py` and `python tools/make_docs_art.py` recreate the screenshots and the banner. The image tools need [Pillow](https://pypi.org/project/pillow/) and `numpy`; the screenshot tool also needs Edge or Chrome installed.

## Contributing

Bug reports and pull requests are welcome. For a bug, the **Copy diagnostics** output from *Settings → Fix* (no personal data in it) plus the steps that led to the problem is the most useful thing you can attach. If you're changing behaviour that touches the unfollow flow, test it against the simulated page first (`?fail=`, `?noop=1` and `?route=gql` exist for exactly that) and never against an account you can't afford to have limited.

Ideas that would be good to have: Firefox support, more interface languages, simple growth stats over time.

## Disclaimer

This is an independent project. It isn't affiliated with, endorsed by or connected to Instagram or Meta. Instagram is a trademark of its owner. The extension uses unofficial internal endpoints that can change at any time, and using automation on Instagram can lead to restrictions on your account. You use it at your own risk.

## License

[MIT](LICENSE). Free to use, change and share.

<br>

<div align="center">

<a href="https://www.devleck.com"><img src="docs/devleck-tile.png" alt="Devleck" width="72"></a>

**Developed by [Devleck](https://www.devleck.com)**

[www.devleck.com](https://www.devleck.com)

</div>
