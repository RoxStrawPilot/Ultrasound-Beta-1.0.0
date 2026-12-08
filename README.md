# Ultrasound 1.0.0

A Google Chrome extension that points out phishing signs in Gmail and blocks risky links.

**Team Cyber Ninjas**, FIU KFSCIS Cybersecurity Capstone, Fall 2026
Concepcion "Connie" Lopez-Barrera (Team Leader and Product Owner), Antonio Mendoza, Emily Castro, Maria Angelica Pinza-Salazar, Royce Edward Barrera

**AI disclosure:** All code in this extension was written by Claude (model: Claude Sonnet 5.5), an AI assistant made by Anthropic, at the request of the team. The team directed the work and is responsible for reviewing, testing and submitting it. This README was drafted by Claude for the team's review.

## What it does

When you open an email in Gmail, Ultrasound shows a banner with the sender, subject and a count of links. **Show details** lists every link, where it really goes and why it was flagged.

| Level | Color | Meaning | What happens on click |
|---|---|---|---|
| Matching (ML) | Blue | Nothing suspicious found. This does not mean the site is verified. | Opens normally |
| Caution (CL) | Orange | Check before trusting, for example a shortened link | Warning box with **Go back** or **Proceed anyway** |
| Suspicious (NML) | Red | A phishing rule was tripped | Blocked. Only **Go back** is offered |

It checks three things:

- **Links:** text that shows a different address from the real one, look-alike domains (including a list of 400 brands), raw IP addresses, hidden usernames in addresses, special international characters, unusual link types and shortened links.
- **Sender:** a display name that does not match the real address, a look-alike sender domain, or a brand name sent from an unrelated or free email service.
- **Wording:** threatening and urgent phrases in the subject and newest message.

If an email has a red sender or wording flag, links to sites that are neither the sender's own nor a listed brand's are also marked red (shortened links stay orange). If one link in a message is red, other links to the same site can be marked red too.

## Requirements

- Google Chrome (the extension uses Manifest V3)
- Gmail on the web (mail.google.com)

There is nothing to build and there are no third-party libraries in the extension.

## Set up and run

1. Unzip `source.zip`.
2. In Chrome, go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the `Ultrasound 1.0.0` folder (the one containing `manifest.json`).
5. Open or reload Gmail, then open an email. The banner appears above the message.

There is no server to start and no command to run. Once loaded, Ultrasound runs whenever Gmail is open.

To remove it, click **Remove** on the Ultrasound card in `chrome://extensions`.

## Files

| File | Purpose |
|---|---|
| `manifest.json` | Extension settings. Runs only on `https://mail.google.com/*`; requests only the `storage` permission |
| `content.js` | Reads the open email, runs the checks, draws the banner and warning boxes |
| `brands.js` | The team's list of 400 brands and their official domains |
| `background.js` | Opens the settings page from the banner |
| `options.html`, `options.js` | Settings page for viewing and removing trusted senders |

To add or correct a brand, edit `brands.js` using the format described at the top of that file, then reload the extension.

## Privacy

- Email is checked inside the browser. The extension makes no network requests and uses no online reputation service.
- The only data it saves is the list of sender addresses for which you ticked **Don't warn me again**. It stays in this browser and can be cleared under **Settings**. Red links are never exempted.
- For testing, this version also writes what it reads (subject, sender, message text, links and flags) to the browser's developer console. It is not sent anywhere, but anyone viewing the console on that computer can see it.

## Known limitations

- It cannot catch every phishing email. A calm message linking to an unfamiliar site may not be flagged.
- It does not follow shortened or tracking links to their final destination.
- Wording checks are English phrase matching and can miss phrases or flag legitimate mail.
- It does not scan attachments or text inside images.
- Chrome's right-click menu can still open a flagged link.
- Clickable areas within an image are blocked when flagged but may not show a visible mark.
- It depends on Gmail's page layout, so a Gmail redesign could stop it from working.
- The brand list and domain-ending list are not complete.

## Quick check

Send yourself a test email containing a link whose text is `www.paypal.com` but which points to `https://example.com`. Open it in Gmail. The link should be marked **Suspicious**, and clicking it should show the block warning.

## Future considerations

An opt-in online link check, off by default, so users can choose whether link addresses leave the browser.
