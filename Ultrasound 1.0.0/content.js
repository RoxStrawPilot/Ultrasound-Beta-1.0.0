// =====================================================================
// AI DISCLOSURE: All code in this extension (Ultrasound) was written by
// Claude, an AI assistant made by Anthropic (model: Claude Sonnet 5.5),
// at the request of the Ultrasound capstone team. The team directed the
// work and is responsible for reviewing, testing and submitting it.
// =====================================================================
//
// Ultrasound 1.0.0 - first full release. Same checks and behavior as 0.4.7;
// only the version number and the manifest description were tidied.
// Includes cards #834, #835, #837a and #837b and every earlier version.
//
// 0.4.7 changes (looks only, nothing is flagged differently):
//   - Highlighted (red/orange) links and buttons now always use dark text,
//     so a button with white text (such as "Reset Password Now") stays
//     readable on the pale highlight.
//   - The reasons for scam-context and known-bad-site links now name the
//     full site shown in the row (news.example.com), not a shortened form.
//
// 0.4.6 changes:
//   - Known-bad site within one message: when a link is red, the site it
//     really goes to is treated as bad for that message, and any other
//     link in the same message to that same site (such as a "button"
//     whose text names no website) also turns red. Not applied to the
//     sender's own site, listed brands, or shorteners.
//
// 0.4.5 changes:
//   - Fix: tracking links in a scam-style email (red sender or wording
//     flag) are red and blocked again when they go to an unknown site.
//     Only shortened links (bit.ly and similar) keep their orange level.
//
// 0.4.4 changes:
//   - Bug fix: in a scam-style email, shortened links (bit.ly and similar)
//     and tracking links were turned red by the scam-context rule below.
//     Their real destination cannot be seen, so they now keep their own
//     level (shortener = orange Caution, tracking = as before).
//
// 0.4.3 changes (renamed from 0.4.2; includes the 0.4.2 changes below):
//   - Orange (Caution) links are now marked in the message too: an orange
//     outline and a "Caution" tag. Clicking one shows the warning box with
//     the reasons and the real address, but this time the box also has a
//     "Proceed anyway" button that opens the link in a new tab. The red
//     (Suspicious) links are unchanged: they can never be opened from the
//     email. Nothing is sent anywhere.
//   - Scam-email context: when a message already has a RED sender flag, or
//     the newest message has a RED wording flag (threat + urgent), every
//     link in it that goes to a site that is NOT the sender's own site and
//     NOT a listed brand's site is turned RED ("this email pressures you
//     and the link goes to an unknown site"). This catches a plain link or
//     "Verify My Account" button whose text matches its address but whose
//     site is made up. Links to the sender's own site or a listed brand's
//     site, and mailto/tel links, are left as they were.
//   - Image links and image-map areas (<area href>) are checked and
//     blocked the same way as text links and buttons.
//   - "Don't warn me again": the Caution warning box has a checkbox,
//     "Don't warn me again about caution links from this sender". If it is
//     ticked when "Proceed anyway" is pressed, that sender's address is
//     saved and their Caution (orange) links are no longer marked or
//     stopped. Red links are NEVER exempt, whoever sent them.
//   - Settings: the saved sender addresses can be viewed and removed on the
//     Ultrasound settings page ("Settings" button in the banner, or Details
//     > Extension options in chrome://extensions). Removing a sender makes
//     the warning come back.
//   - This is the only thing Ultrasound stores: the list of sender
//     addresses you chose, in this browser (chrome.storage.local). It is
//     never sent anywhere and never read by anyone else.
//
// 0.4.1 changes:
//   - Red (Non Matching) links inside the open email are marked right in
//     the message: a red outline and a "Suspicious" tag after the link.
//     Orange (Caution) and blue (Matching) links are left alone.
//   - Clicking a red link does NOT open it. A warning box appears with the
//     reasons and the address it really goes to (plain text, not clickable).
//     There is no "open anyway" button: the link can never be opened from
//     the email. The only button is "Go back".
//   - The mark uses styles only (no extra text added to the email), so it
//     does not change what Ultrasound reads. Nothing is stored or sent.
//   - Known limit: Chrome's right-click menu (open in new tab) cannot be
//     blocked by an extension from this layer; the red mark still shows.
//
// 0.4.0 changes:
//   - #837b, check the sender. The sender's display name is compared with
//     the real sender address:
//       RED     the name shows an email address or website that is not the
//               real sender; the sender's site is a look-alike of a listed
//               brand (paypa1.com); or the name says it is a listed brand
//               (such as "PayPal Support") but the message comes from a
//               free email service (gmail.com and similar).
//       ORANGE  the name says it is a listed brand but the message comes
//               from a site that is not one of that brand's listed domains.
//     A plain person's name that happens to match a brand (a person named
//     Chase) is not flagged.
//   - #837b, check the wording. The subject and the newest message (not
//     quoted older messages) are searched for threatening and urgent
//     phrases:
//       ORANGE  a threat ("your account will be suspended", "legal
//               action"), or two or more different urgent phrases
//               ("act now", "final notice", "within 24 hours").
//       RED     a threat and an urgent phrase together.
//     Flags show in the details box under "Sender and wording", above the
//     links, and the top line shows "Flags: #" when there are any.
//   - The details box can be resized: drag the bar under it up or down,
//     or double-click the bar to reset. The height is remembered while Gmail
//     stays open (in memory only, never stored).
//
// 0.3.2 changes:
//   - Catches a near-copy of a name even when the link text has no ".com".
//     Text that says "youtube" going to youtub1e.com is red. It compares
//     the words in the text with the name of the site the link goes to.
//   - Uses the team's brand list (brands.js, 400 brands) to catch more:
//       RED     the link goes to a look-alike of a listed brand's site
//               (paypa1.com, amazom.com, paypal-secure.com).
//       ORANGE  the text names a listed brand but the link goes to a site
//               that is not one of that brand's listed domains
//               (text "PayPal" going to evil.test), or a site that uses
//               a listed brand's name with a different ending
//               (paypal.net).
//     Never flagged: links on the sender's own site, links from a listed
//     brand's own email to that brand, tracking-style links for the
//     "text names a brand" check, and very common English words that are
//     also brand names (Target, Discover, Square and similar).
//     Brand names shorter than 5 letters only count when the link text
//     is exactly that name (for example "UPS").
//
// #834:  a banner appears when an email is open, nothing on the inbox list.
// #835:  reads the open email (sender, subject, body, links).
// #837a: checks every link. Each link gets one of three levels:
//          ML  (Matching Link)      blue    nothing suspicious found
//          CL  (Caution Link)       orange  destination is hidden, so it
//                                           cannot be checked (shortened links)
//          NML (Non Matching Link)  red     trips a rule, shown first,
//                                           with a plain-words reason
//
// 0.3.1 changes:
//   - Caution level (orange) added between ML and NML.
//   - Shortened links are Caution, not red, because they are often
//     legitimate. A few well-known shorteners that belong to the sender
//     (lnkd.in from linkedin.com, t.co from twitter.com or x.com, goo.gl
//     from google.com) are not flagged at all.
//   - The destination website is shown in bold on its own line. The full
//     long address is hidden behind "Show full address" and is shown as
//     plain text (never as a clickable link).
//   - Tracking links get a gray "Tracking link" tag and the note "The final
//     destination isn't visible from the email." Blue means nothing
//     suspicious was found, not that the site was verified.
//
// A link is NML (red) only when it trips one of these rules:
//   1. The link text shows a web address (or email address) that is not
//      where the link really goes.
//   2. The link is a look-alike: swapped characters (paypa1 for paypal),
//      international characters imitating letters, or a site that is one
//      character away from the sender's own site.
//   3. It goes to a raw IP number instead of a website name.
//   4. A mailto: link whose "email address" is really a web address.
//   5. The address hides a username part (https://paypal.com@evil.test).
//   6. An unusual link type (javascript:, data:).
// Plain words like "CONFIRM" never count as a mismatch, because bulk-mail
// tracking links never match their text.
//
// "Tracking link" is a best guess: the address is very long, or its path
// contains click, track, redirect and similar words.
//
// Look-alikes are found by comparing the text, the real address and the
// sender with each other, plus the team's brand list in brands.js.
//
// Nothing is sent anywhere and nothing is stored. Email text is always
// put into the banner as plain text, never as HTML.

(function () {
  "use strict";

  const BANNER_ID = "ultrasound-test-banner";
  const LOG_PREFIX = "[Ultrasound 1.0.0]";

  let lastSignature = "";     // what we last logged
  let renderedSignature = ""; // what the banner currently shows
  let lastEmail = null;       // most recent read of the open email
  let currentHash = "";       // which email we are on
  // Senders the person chose "Don't warn me again" for (Caution links only).
  let trustedSenders = new Set();
  const STORE_KEY = "trustedSenders";
  function loadTrusted() {
    try {
      if (!(self.chrome && chrome.storage && chrome.storage.local)) return;
      chrome.storage.local.get(STORE_KEY, function (r) {
        trustedSenders = new Set((r && r[STORE_KEY]) || []);
        schedule();
      });
    } catch (e) { /* storage unavailable: just warn every time */ }
  }
  function saveTrusted(address) {
    const a = (address || "").trim().toLowerCase();
    if (!a) return;
    trustedSenders.add(a);
    try {
      if (self.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STORE_KEY]: Array.from(trustedSenders) });
      }
    } catch (e) { /* ignore */ }
  }
  let expanded = false;       // is "Show details" open?
  const dismissed = new Set(); // emails the user closed (cleared on reload)
  let panelHeight = 0;        // height the user dragged the details box to (0 = default)
  const DEFAULT_PANEL = 300;  // default maximum height of the details box, in pixels

  // ---------- reference data (built in, nothing to type in) ----------

  // Registrable domains are normally the last two labels (example.com).
  // These endings use three (example.co.uk). Not a complete list.
  const TWO_PART_SUFFIXES = new Set([
    "co.uk", "org.uk", "ac.uk", "gov.uk", "com.au", "net.au", "org.au",
    "edu.au", "co.nz", "co.jp", "co.in", "co.za", "com.br", "com.mx",
    "com.ar", "com.cn", "com.tr", "com.sg", "com.hk", "co.kr"
  ]);

  // Endings that count as "this text is claiming to be a website".
  // Stops file names like invoice.pdf from being read as websites.
  const COMMON_TLDS = new Set([
    "com", "net", "org", "edu", "gov", "mil", "io", "co", "us", "uk", "info",
    "biz", "app", "dev", "ai", "me", "ly", "tv", "cc", "xyz", "online",
    "site", "shop", "store", "tech", "cloud", "ca", "de", "fr", "es", "mx"
  ]);

  const SHORTENERS = new Set([
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly",
    "rebrand.ly", "cutt.ly", "shorturl.at", "tiny.cc", "lnkd.in", "rb.gy",
    "bl.ink", "t.ly", "s.id"
  ]);

  // Shorteners that belong to a company. Not flagged when the sender is
  // that company.
  const BRANDED_SHORTENERS = {
    "lnkd.in": ["linkedin.com"],
    "t.co": ["twitter.com", "x.com"],
    "goo.gl": ["google.com"]
  };

  // Free email services. A company name sending from one of these is a
  // warning sign. (Used by the #837b sender check.)
  const FREE_MAIL = new Set([
    "gmail.com", "googlemail.com", "yahoo.com", "ymail.com", "outlook.com",
    "hotmail.com", "live.com", "msn.com", "aol.com", "icloud.com", "me.com",
    "mail.com", "gmx.com", "proton.me", "protonmail.com", "yandex.com"
  ]);

  // Words that make a sender name sound like a company department rather
  // than a person ("PayPal Support", "Chase Security").
  const COMPANY_WORDS = new Set([
    "support", "team", "service", "services", "billing", "security", "account",
    "accounts", "customer", "customers", "care", "help", "helpdesk", "alert",
    "alerts", "notification", "notifications", "order", "orders", "official",
    "noreply", "admin", "administrator", "verification", "department", "desk",
    "rewards", "refund", "payment", "payments", "invoice", "delivery",
    "shipping", "tracking", "update", "updates", "login", "signin", "recovery",
    "fraud", "prize", "giveaway", "lottery"
  ]);

  // ---------- brand list (brands.js, edited by the team) ----------

  // Brand names that are also ordinary words. Skipped for the "text names
  // a brand" check so a button saying "Discover" is not questioned.
  const COMMON_WORD_BRANDS = new Set([
    "discover", "target", "delta", "united", "progressive", "square",
    "steam", "shell", "mars", "box", "wise", "tide", "dove", "gap", "mini",
    "fidelity", "vanguard", "subway", "monster", "oracle", "slack", "notion",
    "snowflake", "stripe", "meta", "citi", "mercury", "signal", "wish"
  ]);

  function normText(s) {
    return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }

  const BRANDS = (self.ULTRASOUND_BRANDS || []).map(function (b) {
    const domains = b.domains.map(function (d) { return registrable(d.trim().toLowerCase()); });
    const labels = [];
    domains.forEach(function (d) {
      const l = d.split(".")[0];
      if (labels.indexOf(l) === -1) labels.push(l);
    });
    // Names people might write as link text: the brand name, anything in
    // brackets, and the name part of each domain.
    const names = [b.name.replace(/\(.*?\)/g, " ")];
    const paren = b.name.match(/\((.*?)\)/);
    if (paren) names.push(paren[1]);
    labels.forEach(function (l) { names.push(l); });
    const aliases = [];
    names.forEach(function (n) {
      const phrase = normText(n).split(/[^a-z0-9]+/).filter(Boolean).join(" ");
      const compact = phrase.replace(/ /g, "");
      if (compact.length >= 3 && !COMMON_WORD_BRANDS.has(compact)) {
        aliases.push({ phrase: phrase, compact: compact });
      }
    });
    return { name: b.name, domains: domains, aliases: aliases };
  });

  // Which listed brand does this short text name? (or null)
  // Link text is limited to 4 words, a sender name to 6.
  function brandInText(text, maxWords) {
    const tokens = normText(text).split(/[^a-z0-9]+/).filter(Boolean);
    if (!tokens.length || tokens.length > (maxWords || 4)) return null; // short text only
    const phrase = " " + tokens.join(" ") + " ";
    const whole = tokens.join("");
    for (let i = 0; i < BRANDS.length; i++) {
      const aliases = BRANDS[i].aliases;
      for (let j = 0; j < aliases.length; j++) {
        const a = aliases[j];
        if (a.compact.length >= 5) {
          if (phrase.indexOf(" " + a.phrase + " ") !== -1 || whole === a.compact) return BRANDS[i];
        } else if (whole === a.compact) {
          return BRANDS[i]; // 3-4 letter names: the text must be exactly the name
        }
      }
    }
    return null;
  }

  // Does this site imitate a listed brand's site? Returns
  // { brand, domain, kind } where kind is "copy" or "contains" (red),
  // or "ending" (orange: same name, different ending), or null.
  function brandLookalike(real, sDomain) {
    const dot = real.indexOf(".");
    if (dot < 1) return null;
    const lr = real.slice(0, dot), sr = real.slice(dot);
    const hasDigit = /[0-9]/.test(lr);
    let ending = null;
    for (let i = 0; i < BRANDS.length; i++) {
      const b = BRANDS[i];
      if (b.domains.indexOf(sDomain) !== -1) continue; // sender is this brand
      for (let j = 0; j < b.domains.length; j++) {
        const d = b.domains[j];
        const ld = d.slice(0, d.indexOf(".")), sd = d.slice(d.indexOf("."));
        if (d === real) return null; // it is the brand's real site
        if (lr === ld) {
          if (!ending) ending = { brand: b, domain: d, kind: "ending" };
          continue;
        }
        if (ld.length >= 5 && squash(lr) === squash(ld)) {
          return { brand: b, domain: d, kind: "copy" };
        }
        if (ld.length >= 3 && hasDigit && sr === sd && squash(lr) === squash(ld)) {
          return { brand: b, domain: d, kind: "copy" };
        }
        if (ld.length >= 5 && lr.replace(/[0-9-]/g, "") === ld) {
          return { brand: b, domain: d, kind: "copy" };
        }
        if (ld.length >= 6 && sr === sd && Math.abs(lr.length - ld.length) <= 1 &&
            editDistance(lr, ld) === 1) {
          return { brand: b, domain: d, kind: "copy" };
        }
        if (ld.length >= 5 && lr.split("-").indexOf(ld) !== -1) {
          return { brand: b, domain: d, kind: "contains" };
        }
      }
    }
    return ending;
  }

  // ---------- detect an open email ----------

  // An open email has a thread id after the folder in the URL hash,
  // e.g. #inbox/FMfcgzQ... ; the inbox list is just #inbox.
  function isEmailUrl() {
    return /^#[^/?]+\/[A-Za-z0-9_-]{10,}/.test(location.hash) ||
           /^#(search|label)\/[^/]+\/[A-Za-z0-9_-]{10,}/.test(location.hash);
  }

  // The subject heading only exists in the open-email view.
  function findSubject() {
    return document.querySelector('div[role="main"] h2.hP');
  }

  // ---------- link checking (#837a) ----------

  // Gmail can wrap external links in a google.com/url?q=... redirect.
  // Unwrap it so we record the real destination address.
  function realAddress(href) {
    try {
      const u = new URL(href, location.href);
      if ((u.hostname === "www.google.com" || u.hostname === "google.com") &&
          u.pathname === "/url") {
        const target = u.searchParams.get("q") || u.searchParams.get("url");
        if (target) return target;
      }
      return u.href;
    } catch (e) {
      return href;
    }
  }

  function linkText(a) {
    const text = (a.innerText || a.textContent || "").replace(/\s+/g, " ").trim();
    if (text) return text;
    if (a.querySelector("img")) return "[image link]";
    return a.getAttribute("aria-label") || "[no visible text]";
  }

  // example.com from mail.example.com, example.co.uk from a.example.co.uk
  function registrable(host) {
    const labels = host.toLowerCase().replace(/\.$/, "").split(".");
    if (labels.length <= 2) return labels.join(".");
    const lastTwo = labels.slice(-2).join(".");
    if (TWO_PART_SUFFIXES.has(lastTwo)) return labels.slice(-3).join(".");
    return lastTwo;
  }

  function isIpHost(host) {
    return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.charAt(0) === "[";
  }

  // Does the visible text show a web address? Returns its host, or "".
  function claimedHost(text) {
    if (text.indexOf("@") !== -1) return ""; // an email address, handled apart
    const tokens = text.split(/\s+/);
    for (let i = 0; i < tokens.length; i++) {
      let t = tokens[i].replace(/^[("'<\[]+/, "").replace(/[)"'>\],;:!?.]+$/, "");
      if (!t) continue;
      let host = "";
      if (/^https?:\/\//i.test(t)) {
        try { host = new URL(t).hostname; } catch (e) { host = ""; }
      } else {
        const m = t.match(/^((?:www\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+([a-z]{2,24}))(?:[\/?#].*)?$/i);
        if (m && (/^www\./i.test(m[1]) || COMMON_TLDS.has(m[2].toLowerCase()))) host = m[1];
      }
      if (host) return host.toLowerCase();
    }
    return "";
  }

  // Text that names a site without a dot (like "youtube") but the link goes
  // to a near-copy of that name (youtub1e.com). Returns the word, or "".
  function lookalikeWord(text, real) {
    const label = real.split(".")[0];
    if (label.length < 5) return "";
    const noDigits = label.replace(/[0-9]/g, "");
    const noHyphens = label.replace(/-/g, "");
    const words = text.toLowerCase().match(/[a-z]{5,}/g) || [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w === label) continue;
      if (noDigits === w || noHyphens === w || squash(w) === squash(label) ||
          (w.length >= 7 && editDistance(w, label) === 1)) {
        return w;
      }
    }
    return "";
  }

  // Squash characters that are commonly swapped to imitate another site.
  function squash(s) {
    return s.toLowerCase()
      .replace(/rn/g, "m").replace(/vv/g, "w")
      .replace(/[1il]/g, "l").replace(/0/g, "o")
      .replace(/3/g, "e").replace(/5/g, "s");
  }

  function editDistance(a, b) {
    const dp = [];
    for (let i = 0; i <= a.length; i++) { dp[i] = [i]; }
    for (let j = 1; j <= b.length; j++) { dp[0][j] = j; }
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }
    return dp[a.length][b.length];
  }

  function senderDomain(address) {
    const at = address.lastIndexOf("@");
    return at === -1 ? "" : registrable(address.slice(at + 1).trim());
  }

  // Best guess: very long address, or a path that says click/track/redirect.
  function looksLikeTracking(url) {
    if ((url.pathname + url.search).length >= 120) return true;
    return /\/(click|track|trk|redirect|redir|clk)(\/|\?|$)/i.test(url.pathname);
  }

  // Returns { reasons: [...red], cautions: [...orange], tracking: bool }.
  // Both lists empty = matching link.
  function checkLinkUncached(href, text, senderAddress) {
    const out = { reasons: [], cautions: [], tracking: false };
    const reasons = out.reasons;
    let url;
    try { url = new URL(href); } catch (e) { return out; }
    const scheme = url.protocol;

    if (scheme === "tel:") return out;

    if (scheme === "mailto:") {
      let addr = href.slice(7).split("?")[0];
      try { addr = decodeURIComponent(addr); } catch (e) { /* keep as is */ }
      addr = addr.trim();
      if (/^[a-z][a-z0-9+.-]*:\/\//i.test(addr)) {
        reasons.push("The email address in this link is really a web address (" +
          addr + "), so the link looks broken or disguised.");
        return out;
      }
      const shown = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (shown && shown[0].toLowerCase() !== addr.toLowerCase()) {
        reasons.push("Text shows the email address " + shown[0] +
          " but the link emails " + addr + ".");
      }
      return out;
    }

    if (scheme === "javascript:" || scheme === "data:" || scheme === "vbscript:") {
      reasons.push("This is an unusual kind of link (" + scheme +
        ") that normal emails rarely use.");
      return out;
    }

    if (scheme !== "http:" && scheme !== "https:") return out;

    const host = url.hostname.toLowerCase();
    const real = registrable(host);
    const sDomain = senderDomain(senderAddress || "");

    if (url.username) {
      reasons.push("The address hides a username part (@) that can disguise the real site. It actually goes to " +
        host + ".");
    }

    if (isIpHost(host)) {
      reasons.push("The link goes to a raw number address (" + host +
        ") instead of a website name.");
    }

    if (host.split(".").some(function (l) { return l.indexOf("xn--") === 0; })) {
      reasons.push("The address uses special international characters that can imitate a real site (" +
        host + ").");
    }

    const claimed = claimedHost(text);
    if (claimed && !isIpHost(host)) {
      const claimedReal = registrable(claimed);
      if (claimedReal !== real) {
        if (squash(claimedReal) === squash(real)) {
          reasons.push("This looks like " + claimedReal +
            " (swapped characters) but goes to " + real + ".");
        } else {
          reasons.push("Text says " + claimed + " but the link goes to " + host + ".");
        }
      }
    }

    // Text with a bare name (no ".com") that is a near-copy of the real site.
    if (!claimed && !isIpHost(host)) {
      const word = lookalikeWord(text, real);
      if (word) {
        reasons.push("The text says \"" + word + "\" but the link goes to " + real +
          ", which looks like a copy of that name (extra or swapped characters).");
      }
    }

    // Look-alike of the sender's own site (no brand list needed).
    if (sDomain && sDomain !== real && !isIpHost(host)) {
      const near = squash(sDomain) === squash(real) ||
                   (sDomain.length >= 6 && editDistance(sDomain, real) === 1);
      const alreadyLookalike = reasons.some(function (r) { return r.indexOf("looks like") !== -1; });
      if (near && !alreadyLookalike) {
        reasons.push("The link's site (" + real + ") is almost identical to the sender's site (" +
          sDomain + ") but not the same.");
      }
    }

    // The team's brand list (skipped for IP addresses).
    if (!isIpHost(host)) {
      const imitation = brandLookalike(real, sDomain);
      if (imitation && imitation.kind === "copy") {
        // The brand reason says the same thing as the plain "looks like a
        // copy of that name" reason, so show only one of them.
        for (let i = reasons.length - 1; i >= 0; i--) {
          if (reasons[i].indexOf("looks like a copy of that name") !== -1) reasons.splice(i, 1);
        }
        reasons.push("This site (" + real + ") looks like a copy of " + imitation.brand.name +
          "'s site (" + imitation.domain + ").");
      } else if (imitation && imitation.kind === "contains") {
        reasons.push("This site (" + real + ") uses the name " + imitation.brand.name +
          " but isn't " + imitation.brand.name + "'s site (" + imitation.domain + ").");
      } else if (imitation && imitation.kind === "ending" && !reasons.length &&
                 !(claimed && registrable(claimed) === real)) {
        // (Not flagged when the text itself openly shows this domain.)
        out.cautions.push("This site (" + real + ") uses the name " + imitation.brand.name +
          " but isn't " + imitation.brand.name + "'s listed site (" + imitation.domain + ").");
      } else if (!reasons.length && !claimed && real !== sDomain && !looksLikeTracking(url)) {
        const named = brandInText(text);
        if (named && named.domains.indexOf(real) === -1) {
          out.cautions.push("The text mentions \"" + named.name + "\" but the link goes to " + real +
            ", which isn't one of " + named.name + "'s listed sites (" + named.domains.join(", ") + ").");
        }
      }
    }

    // Shortened link: orange caution, unless it belongs to the sender.
    if (SHORTENERS.has(real)) {
      const owners = BRANDED_SHORTENERS[real];
      const senderOwns = owners && owners.indexOf(sDomain) !== -1;
      if (!senderOwns) {
        out.cautions.push("This is a shortened link (" + real +
          "). Shortened links are often legitimate, but the real destination is hidden, so check where it goes before clicking.");
      }
    } else if (!reasons.length && !claimed && looksLikeTracking(url)) {
      out.tracking = true;
    }

    return out;
  }

  // Gmail re-reads the page often, so remember results for links already
  // checked. (Kept only in memory, never stored.)
  const checkCache = new Map();
  function checkLink(href, text, senderAddress) {
    const key = senderAddress + "\u0001" + text + "\u0001" + href;
    let hit = checkCache.get(key);
    if (!hit) {
      hit = checkLinkUncached(href, text, senderAddress);
      if (checkCache.size > 2000) checkCache.clear();
      checkCache.set(key, hit);
    }
    return { reasons: hit.reasons.slice(), cautions: hit.cautions.slice(), tracking: hit.tracking };
  }

  // ---------- sender and wording checks (#837b) ----------

  // Threatening ("threat") and pressuring ("urgent") phrases.
  const WORDING_PATTERNS = [
    { kind: "threat", re: /\b(?:account|access|card|service|membership|subscription|mailbox|profile)\b[^.!?\n]{0,50}?\b(?:will be|has been|have been|is being|was)\b[^.!?\n]{0,20}?\b(?:suspended|closed|terminated|locked|deactivated|disabled|cancell?ed|restricted|limited|deleted)\b/i },
    { kind: "threat", re: /\blegal action\b/i },
    { kind: "threat", re: /\b(?:will|may) be (?:reported|prosecuted|arrested|fined)\b/i },
    { kind: "threat", re: /\blaw enforcement\b/i },
    { kind: "threat", re: /\bpermanently (?:deleted|disabled|closed|locked|removed)\b/i },
    { kind: "threat", re: /\bfailure to (?:comply|respond|act|pay|verify|confirm|update)\b/i },
    { kind: "threat", re: /\byou will (?:lose|be charged|be fined|forfeit)\b/i },
    { kind: "urgent", re: /\burgent(?:ly)?\b/i },
    { kind: "urgent", re: /\bimmediate(?:ly)?\b/i },
    { kind: "urgent", re: /\bact (?:now|fast|today)\b/i },
    { kind: "urgent", re: /\bfinal (?:notice|warning|reminder|attempt)\b/i },
    { kind: "urgent", re: /\blast chance\b/i },
    { kind: "urgent", re: /\b(?:action|response) (?:is )?required\b/i },
    { kind: "urgent", re: /\btime[- ]sensitive\b/i },
    { kind: "urgent", re: /\b(?:respond|reply|act|verify|confirm|update|pay|call|complete|renew|log ?in|sign ?in)\b[^.!?\n]{0,40}?\bwithin (?:the next )?\d+ (?:hours?|minutes?|days?)\b/i },
    { kind: "urgent", re: /\b(?:expires?|expiring) (?:today|tonight|soon|in \d+ (?:hours?|minutes?|days?))\b/i },
    { kind: "urgent", re: /\bbefore it'?s too late\b/i },
    { kind: "urgent", re: /\b(?:verify|confirm|validate) your (?:account|identity|information|details|email|password|payment)\b/i },
    { kind: "urgent", re: /\b(?:unusual|suspicious) (?:sign[- ]?in |login |account )?activity\b/i }
  ];

  function quoteList(list) {
    return list.slice(0, 4).map(function (p) { return "\"" + p + "\""; }).join(", ");
  }

  // Search the subject and message text. Returns null when nothing worth
  // showing was found.
  const wordingCache = new Map();
  function checkWording(subject, bodyText) {
    const key = subject + "\u0001" + bodyText;
    if (wordingCache.has(key)) return wordingCache.get(key);
    const text = subject + "\n" + bodyText;
    const threat = [], urgent = [];
    WORDING_PATTERNS.forEach(function (p) {
      const m = text.match(p.re);
      if (m) {
        const phrase = m[0].replace(/\s+/g, " ").trim().slice(0, 60);
        (p.kind === "threat" ? threat : urgent).push(phrase);
      }
    });
    let result = null;
    if (threat.length || urgent.length >= 2) {
      const red = threat.length > 0 && urgent.length > 0;
      const why = [];
      if (threat.length) why.push("Threatening wording: " + quoteList(threat));
      if (urgent.length) why.push("Urgent wording: " + quoteList(urgent));
      why.push(red
        ? "Scam emails often pair a threat with a deadline. Check with the company directly, using a phone number or website you already know, before acting."
        : "Pressure wording is common in sales emails too, so check before acting.");
      result = { status: red ? "NML" : "CL", threat: threat, urgent: urgent, why: why };
    }
    if (wordingCache.size > 200) wordingCache.clear();
    wordingCache.set(key, result);
    return result;
  }

  // Compare the sender's display name with the real address. Returns a
  // list of { status: "NML" | "CL", why: "..." }.
  const senderCache = new Map();
  function checkSender(name, address) {
    const key = name + "\u0001" + address;
    if (senderCache.has(key)) return senderCache.get(key);
    const flags = [];
    const nm = (name || "").trim();
    const addr = (address || "").trim().toLowerCase();
    const sDom = addr ? senderDomain(addr) : "";
    if (nm && sDom) {
      // 1. The name shows an email address or website that is not the sender.
      const shownEmail = nm.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (shownEmail) {
        if (shownEmail[0].toLowerCase() !== addr) {
          flags.push({ status: "NML", why: "The sender's name shows the email address " +
            shownEmail[0] + " but the message really comes from " + addr + "." });
        }
      } else {
        const shownHost = claimedHost(nm);
        if (shownHost && registrable(shownHost) !== sDom) {
          flags.push({ status: "NML", why: "The sender's name shows the website " +
            shownHost + " but the message really comes from " + sDom + "." });
        }
      }

      // 2. The sender's own site imitates a listed brand.
      const imitation = brandLookalike(sDom, "");
      if (imitation && imitation.kind === "copy") {
        flags.push({ status: "NML", why: "The sender's site (" + sDom + ") looks like a copy of " +
          imitation.brand.name + "'s site (" + imitation.domain + ")." });
      } else if (imitation && imitation.kind === "contains") {
        flags.push({ status: "NML", why: "The sender's site (" + sDom + ") uses the name " +
          imitation.brand.name + " but isn't " + imitation.brand.name + "'s site (" +
          imitation.domain + ")." });
      } else {
        // 3. The name says it is a listed brand but the message comes from elsewhere.
        const brand = brandInText(nm, 6);
        if (brand && brand.domains.indexOf(sDom) === -1) {
          const tokens = normText(nm).split(/[^a-z0-9]+/).filter(Boolean);
          const joined = tokens.join(" "), compact = tokens.join("");
          const exact = brand.aliases.some(function (a) {
            return a.phrase === joined || a.compact === compact;
          });
          const company = tokens.some(function (t) { return COMPANY_WORDS.has(t); });
          // A plain person's name that matches a brand (a person named
          // Chase) is not flagged: it must be the brand alone or sound
          // like a company department.
          if (exact || company) {
            if (FREE_MAIL.has(sDom)) {
              flags.push({ status: "NML", why: "The sender's name says \"" + nm +
                "\" (" + brand.name + ") but the message comes from a free email address (" +
                sDom + "). Companies rarely send from free email services." });
            } else {
              flags.push({ status: "CL", why: "The sender's name mentions " + brand.name +
                " but the message comes from " + sDom + ", which isn't one of " + brand.name +
                "'s listed sites (" + brand.domains.join(", ") + ")." });
            }
          }
        }
      }
    }
    if (senderCache.size > 500) senderCache.clear();
    senderCache.set(key, flags);
    return flags;
  }

  // Text of a message without the quoted older messages, with a space
  // between pieces so words from separate parts do not run together.
  function plainTextWithoutQuotes(bodyEl) {
    const clone = bodyEl.cloneNode(true);
    Array.from(clone.querySelectorAll(".gmail_quote, blockquote")).forEach(function (q) {
      q.remove();
    });
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) parts.push(walker.currentNode.nodeValue);
    return parts.join(" ").replace(/\s+/g, " ").trim();
  }

  // ---------- read the open email ----------

  // Read one message: the body element plus the sender shown with it.
  function readMessage(bodyEl, main) {
    const container = bodyEl.closest(".adn") || main;
    const senderEl = container.querySelector("span.gD");
    const senderAddress = senderEl ? (senderEl.getAttribute("email") || "") : "";
    const links = Array.from(bodyEl.querySelectorAll("a[href], area[href]")).map(function (a) {
      const text = linkText(a);
      const real = realAddress(a.getAttribute("href"));
      const check = checkLink(real, text, senderAddress);
      return {
        element: a,
        senderAddress: senderAddress,
        visibleText: text,
        realAddress: real,
        status: check.reasons.length ? "NML" : (check.cautions.length ? "CL" : "ML"),
        reasons: check.reasons,
        cautions: check.cautions,
        tracking: check.tracking
      };
    });
    return {
      senderName: senderEl ? (senderEl.getAttribute("name") || senderEl.textContent.trim()) : "",
      senderAddress: senderAddress,
      bodyText: (bodyEl.innerText || "").trim(),
      ownText: plainTextWithoutQuotes(bodyEl),
      links: links
    };
  }

  function readOpenEmail(subjectEl) {
    const main = subjectEl.closest('div[role="main"]') || document;
    const bodies = Array.from(main.querySelectorAll("div.a3s.aiL"));
    if (!bodies.length) return null; // body has not loaded yet
    const subject = subjectEl.innerText.trim();
    const messages = bodies.map(function (b) { return readMessage(b, main); });

    // #837b: sender and wording flags.
    const flags = [];
    messages.forEach(function (m, i) {
      const found = checkSender(m.senderName, m.senderAddress);
      if (found.length) {
        flags.push({
          kind: "sender",
          message: i + 1,
          name: m.senderName,
          address: m.senderAddress,
          status: found.some(function (f) { return f.status === "NML"; }) ? "NML" : "CL",
          why: found.map(function (f) { return f.why; })
        });
      }
    });
    const newest = messages[messages.length - 1];
    const wording = checkWording(subject, newest.ownText);
    if (wording) {
      flags.push({
        kind: "wording",
        message: messages.length,
        status: wording.status,
        why: wording.why
      });
    }

    // Known-bad site within one message: if a link is already red, the site
    // it really goes to is treated as bad for that message, and any other
    // link in the same message going to that same site also turns red.
    // (Not used for the sender's own site, a listed brand's site, or link
    // shorteners, because those do not prove the site itself is bad.)
    messages.forEach(function (m) {
      const own = senderDomain(m.senderAddress);
      const bad = {};
      m.links.forEach(function (link) {
        if (link.status !== "NML") return;
        let u;
        try { u = new URL(link.realAddress); } catch (e) { return; }
        if (u.protocol !== "http:" && u.protocol !== "https:") return;
        const dest = registrable(u.hostname.toLowerCase());
        if (dest === own || SHORTENERS.has(dest)) return;
        if (BRANDS.some(function (b) { return b.domains.indexOf(dest) !== -1; })) return;
        bad[dest] = true;
      });
      m.links.forEach(function (link) {
        if (link.status === "NML") return;
        let u;
        try { u = new URL(link.realAddress); } catch (e) { return; }
        if (u.protocol !== "http:" && u.protocol !== "https:") return;
        const dest = registrable(u.hostname.toLowerCase());
        if (!bad[dest]) return;
        link.reasons = link.reasons.slice(); // do not change the cached result
        link.reasons.push("Another link in this email that misleads you about where it goes also leads to " +
          u.hostname.replace(/^www\./i, "") + ", so this link is treated as suspicious too.");
        link.status = "NML";
      });
    });

    // Scam-email context: unknown destinations become red.
    messages.forEach(function (m, i) {
      const redSender = flags.some(function (f) {
        return f.kind === "sender" && f.message === i + 1 && f.status === "NML";
      });
      const redWording = i === messages.length - 1 && wording && wording.status === "NML";
      if (!redSender && !redWording) return;
      const own = senderDomain(m.senderAddress);
      m.links.forEach(function (link) {
        if (link.status === "NML") return;
        let u;
        try { u = new URL(link.realAddress); } catch (e) { return; }
        if (u.protocol !== "http:" && u.protocol !== "https:") return;
        const dest = registrable(u.hostname.toLowerCase());
        if (dest === own) return;
        // Shortened links hide their real destination, so we cannot say they
        // go to an unknown site. They keep their own level (orange).
        // Tracking links DO show a site, so they are judged like any other.
        if (SHORTENERS.has(dest)) return;
        const known = BRANDS.some(function (b) { return b.domains.indexOf(dest) !== -1; });
        if (known) return;
        link.reasons = link.reasons.slice(); // do not change the cached result
        link.reasons.push(
          (redWording
            ? "This email pressures you to act fast and threatens consequences, and "
            : "This email looks like it is pretending to be someone else, and ") +
          "this link goes to " + u.hostname.replace(/^www\./i, "") + ", which is not the sender's own site or a site Ultrasound knows.");
        link.status = "NML";
      });
    });
    return { subject: subject, messages: messages, flags: flags };
  }

  function signature(email) {
    if (!email) return "loading";
    return email.subject + "|" + email.messages.map(function (m) {
      return m.senderAddress + ":" + m.bodyText.length + ":" + m.links.length;
    }).join(",");
  }

  function allLinks(email) {
    const rows = [];
    email.messages.forEach(function (m, i) {
      m.links.forEach(function (link) {
        rows.push({ link: link, message: i + 1 });
      });
    });
    return rows;
  }

  function counts(email) {
    const c = { total: 0, ml: 0, cl: 0, nml: 0 };
    allLinks(email).forEach(function (r) {
      c.total++;
      if (r.link.status === "NML") c.nml++;
      else if (r.link.status === "CL") c.cl++;
      else c.ml++;
    });
    return c;
  }

  function flagCounts(email) {
    const c = { total: 0, cl: 0, nml: 0 };
    email.flags.forEach(function (f) {
      c.total++;
      if (f.status === "NML") c.nml++; else c.cl++;
    });
    return c;
  }

  function logEmail(email) {
    console.group(LOG_PREFIX + " Read open email");
    console.log("Subject:", email.subject);
    if (email.flags.length) {
      console.log("Sender and wording flags:");
      console.table(email.flags.map(function (f) {
        return { kind: f.kind, status: f.status, message: f.message, why: f.why.join(" ") };
      }));
    } else {
      console.log("Sender and wording flags: none");
    }
    email.messages.forEach(function (m, i) {
      console.group("Message " + (i + 1) + " of " + email.messages.length);
      console.log("Sender name:", m.senderName);
      console.log("Sender address:", m.senderAddress);
      console.log("Body text:", m.bodyText);
      console.log("Links found:", m.links.length);
      if (m.links.length) {
        console.table(m.links.map(function (l) {
          return {
            status: l.status,
            tracking: l.tracking,
            visibleText: l.visibleText,
            realAddress: l.realAddress,
            why: l.reasons.concat(l.cautions).join(" ")
          };
        }));
      }
      console.groupEnd();
    });
    console.groupEnd();
  }

  // ---------- the banner ----------

  // Build an element whose text is set with textContent (never innerHTML),
  // so nothing in an email can inject markup into the banner.
  function el(tag, text, css) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (css) e.style.cssText = css;
    return e;
  }

  function button(label, onClick) {
    const b = el("button", label,
      "margin-left: 10px; padding: 2px 10px; border: 1px solid #1a73e8;" +
      "border-radius: 4px; background: #fff; color: #174ea6; cursor: pointer;" +
      "font: 12px Arial, sans-serif");
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function makeBannerShell() {
    const b = document.createElement("div");
    b.id = BANNER_ID;
    b.style.cssText = [
      "margin: 8px 16px",
      "padding: 8px 12px",
      "background: #e8f0fe",
      "border: 1px solid #1a73e8",
      "border-radius: 6px",
      "color: #174ea6",
      "font: 13px/1.5 Arial, sans-serif",
      "position: relative",
      "z-index: 1"
    ].join(";");
    return b;
  }

  function removeBanner() {
    const old = document.getElementById(BANNER_ID);
    if (old) old.remove();
  }

  function dismissBanner() {
    dismissed.add(location.hash);
    removeBanner();
  }

  function toggleDetails() {
    expanded = !expanded;
    renderedSignature = ""; // force a redraw
    update();
  }

  // "ML: 6" with a hover tip. Hover text is shown by the browser.
  function countSpan(label, number, tip, color) {
    const s = el("span", label + ": " + number,
      "cursor: help; text-decoration: underline dotted; margin-left: 12px;" +
      "font-weight: bold; color: " + color + ";");
    s.title = tip;
    return s;
  }

  function tag(text, bg, color) {
    return el("span", text,
      "display: inline-block; padding: 0 6px; border-radius: 3px; font-size: 11px;" +
      "font-weight: bold; margin-right: 6px; color: " + color + "; background: " + bg + ";");
  }

  // Work out how to show where a link goes: a short bold part, and an
  // optional long part hidden behind "Show full address".
  function describeDestination(address) {
    let u;
    try { u = new URL(address); } catch (e) {
      return { prefix: "Goes to: ", bold: address.slice(0, 80), full: "" };
    }
    if (u.protocol === "mailto:") {
      let a = address.slice(7).split("?")[0];
      try { a = decodeURIComponent(a); } catch (e) { /* keep */ }
      return { prefix: "Emails: ", bold: a, full: "" };
    }
    if (u.protocol === "tel:") {
      let n = address.slice(4);
      try { n = decodeURIComponent(n); } catch (e) { /* keep */ }
      return { prefix: "Calls: ", bold: n, full: "" };
    }
    if (u.protocol === "http:" || u.protocol === "https:") {
      const rest = u.pathname + u.search + u.hash;
      return {
        prefix: "Goes to: ",
        bold: u.hostname,
        full: (rest === "/" || rest === "") ? "" : address
      };
    }
    return { prefix: "Goes to: ", bold: address.slice(0, 80), full: "" };
  }

  const LEVELS = {
    NML: { tag: "Suspicious", bg: "#fce8e6", border: "#d93025", text: "#a50e0e",
           tagBg: "#d93025", sub: "#c5221f" },
    CL:  { tag: "Caution", bg: "#fef3e0", border: "#e8710a", text: "#8a4600",
           tagBg: "#e8710a", sub: "#8a4600" },
    ML:  { tag: "Matching", bg: "#f1f6fe", border: "#1a73e8", text: "#174ea6",
           tagBg: "#1a73e8", sub: "#5f6368" }
  };

  function linkRow(item, showMessageNumber) {
    const link = item.link;
    const L = LEVELS[link.status] || LEVELS.ML;
    const row = el("div", "",
      "margin-bottom: 6px; padding: 5px 8px; border-radius: 4px;" +
      "background: " + L.bg + "; border-left: 4px solid " + L.border + "; color: " + L.text + ";");

    // Line 1: tag(s) and what the link says.
    const head = el("div", "");
    head.appendChild(tag(L.tag, L.tagBg, "#fff"));
    if (link.tracking) head.appendChild(tag("Tracking link", "#e8eaed", "#5f6368"));
    head.appendChild(document.createTextNode("Shows: " + link.visibleText));
    if (showMessageNumber) {
      head.appendChild(el("span", "  (message " + item.message + ")",
        "font-size: 11px; opacity: 0.8;"));
    }
    row.appendChild(head);

    // Line 2: where it goes, website name in bold.
    const dest = describeDestination(link.realAddress);
    const goes = el("div", "", "color: " + L.sub + ";");
    goes.appendChild(document.createTextNode(dest.prefix));
    goes.appendChild(el("strong", dest.bold, "color: " + L.text + "; font-size: 13px;"));
    if (dest.full) {
      const fullEl = el("div", dest.full,
        "display: none; margin-top: 2px; font-size: 11px; color: #5f6368;");
      const toggle = el("button", "Show full address",
        "margin-left: 8px; padding: 0; border: 0; background: none; cursor: pointer;" +
        "font: 11px Arial, sans-serif; text-decoration: underline; color: " + L.text + ";");
      toggle.type = "button";
      toggle.addEventListener("click", function () {
        const open = fullEl.style.display !== "none";
        fullEl.style.display = open ? "none" : "block";
        toggle.textContent = open ? "Show full address" : "Hide full address";
      });
      goes.appendChild(toggle);
      row.appendChild(goes);
      row.appendChild(fullEl);
    } else {
      row.appendChild(goes);
    }

    // Why lines (red reasons first, then orange cautions).
    link.reasons.concat(link.cautions).forEach(function (r) {
      row.appendChild(el("div", "Why: " + r, "font-weight: bold; margin-top: 2px;"));
    });

    if (link.tracking) {
      row.appendChild(el("div", "The final destination isn't visible from the email.",
        "margin-top: 2px; color: #5f6368;"));
    }
    return row;
  }

  // One row for a sender or wording flag, styled like the link rows.
  function flagRow(flag, showMessageNumber) {
    const L = LEVELS[flag.status] || LEVELS.CL;
    const row = el("div", "",
      "margin-bottom: 6px; padding: 5px 8px; border-radius: 4px;" +
      "background: " + L.bg + "; border-left: 4px solid " + L.border + "; color: " + L.text + ";");
    const head = el("div", "");
    head.appendChild(tag(L.tag, L.tagBg, "#fff"));
    if (flag.kind === "sender") {
      const who = flag.name
        ? flag.name + (flag.address ? " <" + flag.address + ">" : "")
        : (flag.address || "unknown sender");
      head.appendChild(document.createTextNode("Sender: " + who));
    } else {
      head.appendChild(document.createTextNode("Wording in this email"));
    }
    if (showMessageNumber) {
      head.appendChild(el("span", "  (message " + flag.message + ")",
        "font-size: 11px; opacity: 0.8;"));
    }
    row.appendChild(head);
    flag.why.forEach(function (r) {
      row.appendChild(el("div", "Why: " + r, "font-weight: bold; margin-top: 2px;"));
    });
    return row;
  }

  // Keep the box height within sensible limits and remember it.
  function setPanelHeight(list, px) {
    const max = Math.max(120, Math.floor(window.innerHeight * 0.9));
    panelHeight = Math.min(max, Math.max(80, Math.round(px)));
    list.style.maxHeight = panelHeight + "px";
  }

  // The bar under the details box. Drag it up or down to resize the box;
  // double-click to go back to the default size.
  function resizeHandle(list) {
    const h = el("div", "⋯  drag to resize  ⋯",
      "text-align: center; font-size: 11px; color: #5f6368; cursor: ns-resize;" +
      "user-select: none; padding: 3px 0 0; touch-action: none;");
    h.title = "Drag up or down to change the height of this box. Double-click to reset.";
    h.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      const startY = e.clientY;
      const startH = list.getBoundingClientRect().height || panelHeight || DEFAULT_PANEL;
      function move(ev) { setPanelHeight(list, startH + (ev.clientY - startY)); }
      function stop() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", stop);
        document.removeEventListener("pointercancel", stop);
      }
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", stop);
      document.addEventListener("pointercancel", stop);
    });
    h.addEventListener("dblclick", function () {
      panelHeight = 0;
      list.style.maxHeight = DEFAULT_PANEL + "px";
    });
    return h;
  }

  function renderBanner(banner, email) {
    while (banner.firstChild) banner.removeChild(banner.firstChild);

    const top = el("div", "", "display: flex; align-items: center; flex-wrap: wrap;");
    const summary = el("span", "", "flex: 1 1 auto; min-width: 200px;");
    let c = { total: 0, ml: 0, cl: 0, nml: 0 };

    if (!email) {
      summary.textContent = "Ultrasound is checking this email...";
    } else {
      c = counts(email);
      const last = email.messages[email.messages.length - 1];
      const from = last.senderName
        ? last.senderName + (last.senderAddress ? " <" + last.senderAddress + ">" : "")
        : (last.senderAddress || "unknown sender");
      summary.appendChild(el("strong", "From: "));
      summary.appendChild(document.createTextNode(from + "   "));
      summary.appendChild(el("strong", "Subject: "));
      summary.appendChild(document.createTextNode(email.subject + "   "));
      summary.appendChild(el("strong", "Links: "));
      summary.appendChild(document.createTextNode(String(c.total)));
      if (c.total > 0) {
        summary.appendChild(countSpan("ML", c.ml, "Matching Link", "#174ea6"));
        // Orange count only appears when there is at least one caution link.
        if (c.cl > 0) summary.appendChild(countSpan("CL", c.cl, "Caution Link", "#e8710a"));
        summary.appendChild(countSpan("NML", c.nml, "Non Matching Link",
          c.nml > 0 ? "#d93025" : "#174ea6"));
      }
      // Sender and wording flags (#837b): only shown when there are some.
      const fc = flagCounts(email);
      if (fc.total > 0) {
        summary.appendChild(countSpan("Flags", fc.total, "Sender and wording flags",
          fc.nml > 0 ? "#d93025" : "#e8710a"));
      }
    }
    top.appendChild(summary);

    if (email && (c.total > 0 || email.flags.length > 0)) {
      top.appendChild(button(expanded ? "Hide details" : "Show details", toggleDetails));
    }
    top.appendChild(button("Settings", function () {
      try { chrome.runtime.sendMessage({ type: "ultrasound-open-settings" }); } catch (e) { /* ignore */ }
    }));
    top.appendChild(button("Dismiss", dismissBanner));
    banner.appendChild(top);

    if (email && expanded) {
      const list = el("div", "",
        "margin-top: 8px; overflow: auto; background: #fff;" +
        "border: 1px solid #c6dafc; border-radius: 4px; padding: 6px 8px;" +
        "font-size: 12px; word-break: break-all;");
      list.style.maxHeight = (panelHeight || DEFAULT_PANEL) + "px";
      const multi = email.messages.length > 1;
      const rows = allLinks(email);
      const heading = function (text) {
        return el("div", text, "font-weight: bold; margin: 2px 0 6px; color: #174ea6;");
      };

      // Sender and wording flags first (red, then orange), then the links.
      if (email.flags.length) {
        list.appendChild(heading("Sender and wording"));
        ["NML", "CL"].forEach(function (level) {
          email.flags.filter(function (f) { return f.status === level; })
                     .forEach(function (f) { list.appendChild(flagRow(f, multi)); });
        });
        if (rows.length) list.appendChild(heading("Links"));
      }

      // Links: red (NML), then orange (CL), then blue (ML). Within each
      // level, keep the email's own order.
      ["NML", "CL", "ML"].forEach(function (level) {
        rows.filter(function (r) { return r.link.status === level; })
            .forEach(function (r) { list.appendChild(linkRow(r, multi)); });
      });
      banner.appendChild(list);
      banner.appendChild(resizeHandle(list));
    }
  }

  // ---------- danger link overlay (0.4.1) ----------

  const MARK_ATTR = "data-ultrasound-danger";
  const linkInfo = new WeakMap(); // link element -> what we found about it

  function ensureOverlayStyles() {
    if (document.getElementById("ultrasound-overlay-style")) return;
    const st = document.createElement("style");
    st.id = "ultrasound-overlay-style";
    st.textContent =
      "a[" + MARK_ATTR + "] { outline: 2px solid #d93025 !important; outline-offset: 1px;" +
      " background: #fce8e6 !important; border-radius: 3px; cursor: not-allowed !important; color: #202124 !important; }" +
      "a[" + MARK_ATTR + "] * { color: #202124 !important; }" +
      "a[" + MARK_ATTR + "]::after { content: \" \\26A0  Suspicious\"; font: bold 11px Arial, sans-serif;" +
      " color: #fff; background: #d93025; border-radius: 3px; padding: 1px 5px; margin-left: 4px;" +
      " white-space: nowrap; }" +
      "a[" + MARK_ATTR + "=\"caution\"] { outline-color: #e8710a !important; background: #fef0e0 !important; cursor: pointer !important; }" +
      "a[" + MARK_ATTR + "=\"caution\"]::after { content: \" \\26A0  Caution\"; background: #e8710a; }";
    document.head.appendChild(st);
  }

  function markDangerLinks(email) {
    ensureOverlayStyles();
    email.messages.forEach(function (m) {
      m.links.forEach(function (link) {
        const a = link.element;
        if (!a) return;
        const exempt = link.status === "CL" && link.senderAddress &&
          trustedSenders.has(link.senderAddress.toLowerCase());
        if (!exempt && (link.status === "NML" || link.status === "CL")) {
          linkInfo.set(a, link);
          const level = link.status === "NML" ? "1" : "caution";
          if (a.getAttribute(MARK_ATTR) !== level) {
            a.setAttribute(MARK_ATTR, level);
            a.setAttribute("title", link.status === "NML"
              ? "Ultrasound: suspicious link. Click to see why. It cannot be opened from here."
              : "Ultrasound: caution link. Click to see why. You can still choose to proceed.");
          }
        } else if (a.hasAttribute(MARK_ATTR)) {
          a.removeAttribute(MARK_ATTR);
          a.removeAttribute("title");
        }
      });
    });
  }

  function closeWarning() {
    const old = document.getElementById("ultrasound-warning");
    if (old) old.remove();
  }

  // Only used for Caution (orange) links, after the person clicks "Proceed anyway".
  function openAnyway(link) {
    const target = link.realAddress || "";
    if (!target) return;
    const opener = document.createElement("a"); // not marked, so it is not blocked
    opener.href = target;
    opener.target = "_blank";
    opener.rel = "noopener noreferrer";
    opener.style.display = "none";
    document.body.appendChild(opener);
    opener.click();
    opener.remove();
  }

  function showWarning(link) {
    closeWarning();
    const back = el("div", "",
      "position: fixed; inset: 0; background: rgba(0,0,0,0.55); z-index: 2147483647;" +
      "display: flex; align-items: center; justify-content: center;");
    back.id = "ultrasound-warning";
    const caution = link.status === "CL";
    const box = el("div", "",
      "background: #fff; color: #202124; max-width: 520px; width: 90%; border-radius: 8px;" +
      "border-top: 8px solid " + (caution ? "#e8710a" : "#d93025") + "; padding: 18px 20px; font: 14px Arial, sans-serif;" +
      "box-shadow: 0 8px 30px rgba(0,0,0,0.4); max-height: 85vh; overflow: auto");
    box.setAttribute("role", "alertdialog");
    box.appendChild(el("div", caution ? "Ultrasound says be careful with this link" : "Ultrasound blocked this link", "font: bold 17px Arial, sans-serif; color: " + (caution ? "#b05a00" : "#b3261e") + "; margin-bottom: 8px"));
    box.appendChild(el("div", caution ? "This link may be fine, but check it first. It was not opened yet. Why:" : "This link looks suspicious, so it was not opened. Why:", "margin-bottom: 6px"));
    const ul = el("ul", "", "margin: 0 0 10px 18px; padding: 0");
    (caution ? link.cautions : link.reasons || []).forEach(function (r) { ul.appendChild(el("li", r, "margin-bottom: 4px")); });
    box.appendChild(ul);
    box.appendChild(el("div", "The link says:", "font-size: 12px; color: #5f6368"));
    box.appendChild(el("div", link.visibleText || "(no text)", "margin-bottom: 8px; word-break: break-all"));
    box.appendChild(el("div", "It really goes to (plain text, not clickable):", "font-size: 12px; color: #5f6368"));
    box.appendChild(el("div", link.realAddress || "", "margin-bottom: 14px; word-break: break-all; font-family: monospace; background: #f1f3f4; padding: 6px; border-radius: 4px"));
    box.appendChild(el("div", "If you think this email is real, contact the sender using a phone number or website you already know.", "font-size: 12px; color: #5f6368; margin-bottom: 14px"));
    const goBack = el("button", "Go back",
      "padding: 6px 18px; border: 0; border-radius: 4px; background: #1a73e8; color: #fff; cursor: pointer; font: bold 13px Arial, sans-serif");
    goBack.type = "button";
    goBack.addEventListener("click", closeWarning);
    box.appendChild(goBack);
    let remember = null;
    if (caution && link.senderAddress) {
      const row = el("label", "", "display: block; margin: 0 0 12px; font-size: 13px; cursor: pointer");
      remember = document.createElement("input");
      remember.type = "checkbox";
      remember.style.marginRight = "6px";
      row.appendChild(remember);
      row.appendChild(document.createTextNode("Don't warn me again about caution links from " + link.senderAddress + " (only used if you press Proceed anyway; you can undo this in Settings)"));
      box.insertBefore(row, goBack);
    }
    if (caution) {
      const proceed = el("button", "Proceed anyway",
        "margin-left: 10px; padding: 6px 14px; border: 1px solid #e8710a; border-radius: 4px; background: #fff; color: #b05a00; cursor: pointer; font: 13px Arial, sans-serif");
      proceed.type = "button";
      proceed.addEventListener("click", function () {
        if (remember && remember.checked) saveTrusted(link.senderAddress);
        closeWarning();
        openAnyway(link);
      });
      box.appendChild(proceed);
    }
    box.appendChild(el("div", "Added by Ultrasound. Code written by Claude, an AI assistant made by Anthropic.", "font-size: 10px; color: #80868b; margin-top: 12px"));
    back.appendChild(box);
    back.addEventListener("click", function (e) { if (e.target === back) closeWarning(); });
    document.body.appendChild(back);
    goBack.focus();
  }

  function blockClick(e) {
    const a = e.target && e.target.closest ? e.target.closest("a[" + MARK_ATTR + "], area[" + MARK_ATTR + "]") : null;
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    const link = linkInfo.get(a);
    if (link) showWarning(link);
  }
  document.addEventListener("click", blockClick, true);
  document.addEventListener("auxclick", blockClick, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeWarning();
  }, true);

  // ---------- main loop ----------

  function update() {
    // New email? Start with details closed.
    if (location.hash !== currentHash) {
      currentHash = location.hash;
      expanded = false;
      renderedSignature = "";
    }

    const subject = isEmailUrl() ? findSubject() : null;

    if (!subject) {
      removeBanner(); // inbox list or other page: show nothing
      lastSignature = "";
      renderedSignature = "";
      lastEmail = null;
      return;
    }

    const email = readOpenEmail(subject);
    lastEmail = email;
    if (email) markDangerLinks(email);
    const sig = signature(email);

    // Log to the console (for the team to verify) when what we read changes.
    if (email && sig !== lastSignature) {
      lastSignature = sig;
      logEmail(email);
    }

    if (dismissed.has(location.hash)) {
      removeBanner();
      return;
    }

    // Place the banner at the top of the message area.
    const host = subject.closest('div[role="main"]') || subject.parentElement;
    let banner = document.getElementById(BANNER_ID);
    if (!(banner && banner.parentElement === host && host.firstChild === banner)) {
      removeBanner();
      banner = makeBannerShell();
      host.insertBefore(banner, host.firstChild);
      renderedSignature = ""; // new element: draw it
    }

    if (renderedSignature !== sig) {
      renderedSignature = sig;
      renderBanner(banner, lastEmail);
    }
  }

  // Gmail is a single-page app: re-check on navigation and DOM changes.
  let timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(update, 150);
  }

  window.addEventListener("hashchange", schedule);
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  loadTrusted();
  try {
    if (self.chrome && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (ch) {
        if (ch[STORE_KEY]) { trustedSenders = new Set(ch[STORE_KEY].newValue || []); schedule(); }
      });
    }
  } catch (e) { /* ignore */ }
  update();
})();
