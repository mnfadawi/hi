# Phone ElectriK: memory for Claude

This file is loaded at the start of every session. **Read `tiktok/PLAYBOOK.md` before any video, caption or social work.** It holds the full standard.

## The business
Phone ElectriK · 3025 Artesia Blvd STE 101, Torrance, CA 90504 · (323) 348-6756
Mon–Sat 9AM–8PM, Sun 10AM–6PM · walk-ins welcome · 90-day warranty · Google 4.8★ (396), Yelp 4.7★
Socials: Instagram @phoneelectrik (strongest) · TikTok @phoneelectrik (display name locked to "Total Wireless" by TikTok Shop) · YouTube @PhoneElectrik
Website: phoneelectrik.com (GitHub Pages, deployed from `main`).

## Owner's rules (always)
- **Ask the owner before editing or changing anything.** When editing, add rather than remove. Delete and re-post a video ONLY when something is wrong with it (a mistake, or viewers complain, e.g. music too loud). Never delete a video just because it got few views.
- Professional, never jokey. Say "we" / "the store", not "I".
- No deals, sales, discounts, "free", or holiday hours. Holiday content is general, with no religious wording.
- No DIY repair tips (the goal is to bring people into the shop). Never say "clean" for charging ports. No Facebook: Instagram already auto-posts to Facebook, so nothing separate is made for it.
- **Never promise a repair time.** Laptops, Apple Watch, iPad and consoles vary from same day to a week or more: "Timing depends on the device and the part."
- **Prices:** sometimes given by phone, sometimes the customer must come in. Say "it depends," never promise either.
- **Comment screenshots:** for each comment, say reply by text, reply with a video (Reel/TikTok video reply for good questions, doubters, requests), or no reply. Text replies are short, generic, professional. Neutral emojis only (🙏👍🔧📱): no ❤️🥰😍🌹, no GIFs or stickers.
- **Research decides, not the owner's guess.** When the owner says "make it short", "plain", "I think…", that is only their idea. Research it first and make it the way the research says, even if that's different. Then explain why, simply.
- **Every task = brother's style + research.** For anything made (video, caption, cover, title, description, post plan),
  apply what works on the brother's TikTok @om.aarr1 (bold all-caps headline the whole video, question/money/number hook,
  problem in 0–2 s, fast cuts, posting often; hits of 14–39K views) AND what research says, to maximize views, followers
  and going viral. Say briefly which parts come from each. If they conflict, follow research and explain.
- **The goal of everything:** max followers, views, likes, comments, shares, going viral, AND walk-ins, so people
  come in saying "I saw you on TikTok/Instagram". For recognition: the same faces and storefront often, the same opening
  line ("Phone ElectriK in Torrance"), the same orange/black look and covers, the shop sign or counter in videos,
  and an "As seen on TikTok & Instagram" sign in the store. Ask every customer "How did you hear about us?" to measure it.
- **Mindset: always improve, never remove.** Posted videos with nothing wrong stay as they are (low views is not a reason to delete). Every new video aims
  to beat the last one (more views, comments, shares, followers). Reviews are written as "what worked / what to improve
  next", never as failures or talking bad about past work. It's always a learning process.
- Never share the owner's email or personal details with outside services.

## Videos (details in tiktok/PLAYBOOK.md)
- Every new video follows **THE PHONE ELECTRIK VIDEO STANDARD**: problem in 0–2 s, all-caps headline for the whole video, "Phone ElectriK, Torrance" by second 5, picture change about every 3 s, follow ask said in the middle + orange pill, growth line at the end, short ending. Old videos are not redone.
- **Every repair = 3 videos:** (1) TikTok + YouTube Shorts, the same vertical video, 15–30 s; (2) Instagram, its own vertical version, ~45–60 s; (3) the full horizontal YouTube video.
- **Full YouTube video order:** hook → owner's neon intro, first 5 s with its own music (`tiktok/assets/outro/ScreenRecording_08-28-2026 16-16-21_1.mov`) → title card → steps → subscribe card → outro `tiktok/assets/outro/youtube-outro-fixed.mp4` (@PhoneElectrik). Don't use `youtube-outro.mp4`, which has the old handle.
- Captions match every word said. Captions start with 📍Torrance, then the location-tag reminder, the growth line "Follow, like, comment, share, subscribe", and the full address with zip.
- Hashtags: exactly 5 on Instagram/TikTok; up to 15 on YouTube.
- Each video gets `tiktok/out/<id>.txt` with ready-to-paste TikTok, Instagram and YouTube captions, titles and descriptions.
- **Talking videos, owner's standard (Dec 2026):** face always fully visible (nothing over the face, nothing overlapping: `"layout": "face"`); voice clear, loud and full; background noise and music very low; no distracting sounds (filter them, e.g. `dering.py` for a ringing phone); smooth: cut stutters, restarts and long pauses with soft crossfades so no cut is noticeable, and speed up slightly (1.05–1.1×) if the delivery is slow. Check every render (frames, loudness, a speech-to-text pass) before sending.
- Tools: `tiktok/repair_edit.py` (repair videos from `tiktok/clips/*.json`), `talking_clip.py` (talking videos), `make_videos.py`, `captions.py`, `music.py`.
- Filming now: iPhone only (hook with the front camera, fixed-angle bench recording, end line). The W&O Q7 camera takes over the bench recording when it arrives.

## Git
- Work on branch `claude/charming-shannon-llblmc`. Website changes go live only when the owner says so (via a PR to `main`).
