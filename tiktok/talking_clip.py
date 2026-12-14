#!/usr/bin/env python3
"""Turn a real phone-recorded clip into a branded post: on-screen captions timed to the speech,
the Torrance/walk-ins tag at the top, and the shop's end card at the end.

Usage: python3 tiktok/talking_clip.py clip.json
clip.json: {"id": "...", "source": "path/to/raw.mov", "start": 0.4, "end": 55.6,
            (or "segments": [[0.6, 7.8], [9.0, 16.9], ...] to keep only those pieces),
            "captions": [[start_sec, end_sec, "text with *orange* words"], ...],
            "hook": "HEADLINE", "hook_seconds": "all" (house style: headline on screen the whole video),
            "follow": [[8, 11], [24, 27]] (seconds of the finished video when the follow/subscribe pill shows),
            "speed": 1.1 (optional: whole video slightly faster, voice pitch kept)}
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
import make_videos as mv

W, H, FPS = mv.W, mv.H, mv.FPS


def caption_layer(text, label=None, low=False, top_y=None):
    """A dark rounded box with big white text, orange for *starred* words, sitting at chest height.
    low=True (talking videos, from Dec 2026): a bit smaller and anchored low, ending at y=1540 (above the apps'
    bottom text), so it sits under the chin and never covers the face."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    words = mv.parse(text)
    if top_y is not None:  # layout "top": the face sits low in the frame, so captions go just under the headline
        fnt, lines, size = mv.fit(words, "ExtraBold", 62, W - 150, 230)
    elif low:
        fnt, lines, size = mv.fit(words, "ExtraBold", 66, W - 150, 260)
    else:
        fnt, lines, size = mv.fit(words, "ExtraBold", 84, W - 220, 360)
    line_h = size * 1.15
    box_h = len(lines) * line_h + 60
    top = top_y if top_y is not None else (1540 - box_h if low else 1180)
    d = ImageDraw.Draw(layer)
    widths = [sum(fnt.getlength(w) for w, _ in ln) + fnt.getlength(" ") * (len(ln) - 1) for ln in lines]
    bw = max(widths) + 80
    d.rounded_rectangle((W / 2 - bw / 2, top, W / 2 + bw / 2, top + box_h), 28, fill=(17, 17, 17, 200))
    mv.draw_lines(layer, lines, fnt, size, W / 2, top + 26, 10, line_gap=1.15)
    if label:  # big orange number/label above the caption, e.g. "1"
        lf = mv.font("Black", 110)
        lw = lf.getlength(label)
        d.rounded_rectangle((W / 2 - lw / 2 - 40, top - 170, W / 2 + lw / 2 + 40, top - 24), 30, fill=mv.ORANGE)
        d.text((W / 2 - lw / 2, top - 168), label, font=lf, fill=mv.WHITE)
    return layer


def hook_layer(text):
    """A big headline across the upper part of the screen for the first seconds (the scroll-stopper)."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fnt, lines, size = mv.fit(mv.parse(text), "Black", 96, W - 140, 420)
    lh = size * 1.12
    widths = [sum(fnt.getlength(w) for w, _ in ln) + fnt.getlength(" ") * (len(ln) - 1) for ln in lines]
    bw, bh = max(widths) + 80, len(lines) * lh + 56
    top = 250
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle((W / 2 - bw / 2, top, W / 2 + bw / 2, top + bh), 30, fill=(255, 255, 255, 240))
    mv.draw_lines(layer, lines, fnt, size, W / 2, top + 26, 10, color=(17, 17, 17), line_gap=1.12)
    return layer


def follow_layer(text="FOLLOW + SUBSCRIBE", sub="for more repair tips", top=1440):
    """An orange pill asking people to follow, shown for a few seconds mid-video and before the end card.
    Sits above the bottom area the apps cover with their own buttons and text."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f, fs = mv.font("Black", 64), mv.font("Bold", 40)
    bw = max(f.getlength(text), fs.getlength(sub)) + 100
    d.rounded_rectangle((W / 2 - bw / 2, top, W / 2 + bw / 2, top + 150), 40, fill=mv.ORANGE)
    d.text((W / 2 - f.getlength(text) / 2, top + 16), text, font=f, fill=mv.WHITE)
    d.text((W / 2 - fs.getlength(sub) / 2, top + 92), sub, font=fs, fill=mv.WHITE)
    return layer


def top_follow_layer(text="FOLLOW + SUBSCRIBE"):
    """Compact orange follow pill in the store-tag spot at the very top, so it covers nothing."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = mv.font("Black", 52)
    tw = f.getlength(text)
    d.rounded_rectangle((W / 2 - tw / 2 - 40, 100, W / 2 + tw / 2 + 40, 196), 48, fill=mv.ORANGE)
    d.text((W / 2 - tw / 2, 112), text, font=f, fill=mv.WHITE)
    return layer


def top_tag():
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    tf = mv.font("Bold", 34)
    tag = "PHONE ELECTRIK  ·  TORRANCE  ·  WALK-INS WELCOME"
    tw = tf.getlength(tag)
    d.rounded_rectangle((W / 2 - tw / 2 - 26, 120, W / 2 + tw / 2 + 26, 186), 33, fill=(17, 17, 17, 190))
    d.text((W / 2 - tw / 2, 132), tag, font=tf, fill=mv.WHITE)
    return layer


def main(cfg_path):
    cfg = json.load(open(cfg_path))
    os.makedirs(mv.OUT, exist_ok=True)
    out = os.path.join(mv.OUT, cfg["id"] + ".mp4")
    tag = top_tag()
    # keep the face clear. "face": captions low (face high in frame). "top": captions just under the headline
    # (face low in frame, e.g. the counter camera). Both put the follow pill at the very top.
    face = cfg.get("layout") in ("face", "top")
    top_y = None
    if cfg.get("layout") == "top" and cfg.get("hook"):
        top_y = hook_layer(cfg["hook"]).getbbox()[3] + 24
    caps = [(c[0], c[1], caption_layer(c[2], c[3] if len(c) > 3 else None, low=face, top_y=top_y)) for c in cfg["captions"]]

    # 1) the talking part(s): each kept piece of the recording, with overlays and cleaned-up audio.
    #    "segments" lists the [start, end] pieces to keep (repeats and stumbles left out); captions use
    #    the recording's own times, so they stay on the words they belong to.
    pieces = []
    hook = hook_layer(cfg["hook"]) if cfg.get("hook") else None
    hook_secs = cfg.get("hook_seconds", 3.0)
    if hook_secs == "all":  # house style: the headline stays at the top for the whole video
        hook_secs = float("inf")
    # "follow": [[start, end], ...] in output seconds: when the follow/subscribe pill shows
    # the pill always sits just under whatever caption is showing, so they never overlap
    follow_sub = cfg.get("follow_sub", "for more repair tips")
    _pills = {}
    def follow_at_top(top):
        top = int(max(1440, top))
        if top not in _pills:
            _pills[top] = follow_layer(sub=follow_sub, top=top)
        return _pills[top]
    follow = True if cfg.get("follow") else None
    top_follow = top_follow_layer()
    follow_at = cfg.get("follow") or []
    out_n = 0  # frames written so far across all pieces
    for k, (start, end) in enumerate(cfg.get("segments") or [[cfg["start"], cfg["end"]]]):
        talk = f"{out}.talk{k}.mp4"
        smooth = cfg.get("smooth_cuts")
        # Smooth cuts: every other piece is framed slightly closer ("punch-in"), so a cut reads as a camera
        # change instead of a jump, and each piece's audio fades in/out over a few ms so cuts don't click.
        z = cfg.get("punch_in", 1.12) if smooth and k % 2 == 1 else 1.0
        zoom = (f",scale={int(W * z) // 2 * 2}:{int(H * z) // 2 * 2},crop={W}:{H}:{(int(W * z) // 2 * 2 - W) // 2}:"
                f"{int((int(H * z) // 2 * 2 - H) * 0.38)}") if z > 1 else ""
        dur = end - start
        nr = cfg.get("denoise", 12)  # dB of background-noise reduction (owner's standard: low background, e.g. 18)
        afx = (f"highpass=f=80,afftdn=nr={nr}:nf=-30:tn=1," + f"afade=t=in:d=0.03,afade=t=out:st={max(dur - 0.05, 0):.3f}:d=0.05,aresample=44100"
               if smooth else "highpass=f=80,afftdn=nf=-25,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100")
        reader = subprocess.Popen(
            ["ffmpeg", "-loglevel", "error", "-ss", str(start), "-to", str(end), "-i", cfg["source"],
             "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}{zoom},fps={FPS}",
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        writer = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-ss", str(start), "-to", str(end), "-i", cfg["source"],
             "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
             "-af", afx, "-ac", "2",
             "-c:a", "aac", "-b:a", "160k", "-shortest", talk], stdin=subprocess.PIPE)
        n = 0
        frame_bytes = W * H * 3
        while True:
            buf = reader.stdout.read(frame_bytes)
            if len(buf) < frame_bytes:
                break
            t = start + n / FPS  # time in the original recording
            img = Image.frombuffer("RGB", (W, H), buf).convert("RGBA")
            # time in the finished video: each crossfade so far overlaps the pieces by "crossfade" seconds
            out_t = out_n / FPS - k * (cfg.get("crossfade") or 0)
            showing_follow = follow is not None and any(a <= out_t < b for a, b in follow_at)
            if not (face and showing_follow):
                img.alpha_composite(tag)
            if hook is not None and out_n / FPS < hook_secs:
                img.alpha_composite(hook)
            cap_bottom = 0
            for a, b, layer in caps:
                if a <= t < b:
                    img.alpha_composite(layer)
                    cap_bottom = max(cap_bottom, layer.getbbox()[3] if layer.getbbox() else 0)
            if showing_follow:
                img.alpha_composite(top_follow if face else follow_at_top(cap_bottom + 24))
            out_n += 1
            writer.stdin.write(img.convert("RGB").tobytes())
            n += 1
        writer.stdin.close(); writer.wait(); reader.wait()
        pieces.append(talk)

    # 2) the shop's end card (no voice)
    end_card = out + ".end.mp4"
    data = json.load(open(os.path.join(mv.HERE, "videos.json")))
    end_secs = cfg.get("end_seconds", 3.0)
    slide = dict(data["end"], seconds=end_secs)
    w2 = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
         "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", end_card],
        stdin=subprocess.PIPE)
    for i in range(int(end_secs * FPS)):
        img = mv.background(i)
        mv.render_slide(img, slide, i / FPS, 0, 1, "")
        w2.stdin.write(img.convert("RGB").tobytes())
    w2.stdin.close(); w2.wait()

    # 3) join them. "crossfade": 0.2 blends each cut into the next (video dissolve + audio crossfade)
    #    so jump cuts don't look or sound like jumps.
    xf = cfg.get("crossfade")
    if xf and len(pieces) > 1:
        durs = [float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                     capture_output=True, text=True).stdout) for p in pieces]
        inputs, fc, v, a, t = [], [], "0:v", "0:a", durs[0]
        for p in pieces:
            inputs += ["-i", p]
        for i in range(1, len(pieces)):
            off = t - xf
            fc.append(f"[{v}][{i}:v]xfade=transition=fade:duration={xf}:offset={off:.3f}[v{i}]")
            fc.append(f"[{a}][{i}:a]acrossfade=d={xf}[a{i}]")
            v, a, t = f"v{i}", f"a{i}", off + durs[i]
        joined = out + ".joined.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc),
                        "-map", f"[{v}]", "-map", f"[{a}]", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", joined], check=True)
        for p in pieces:
            os.remove(p)
        pieces = [joined]
    lst = out + ".txt"
    open(lst, "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in pieces + [end_card]))
    if cfg.get("music"):  # soft background music under the whole clip
        import music
        total = sum(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                         capture_output=True, text=True).stdout) for p in pieces + [end_card])
        bed = music.make(total, out + ".music.wav", melody=cfg.get("music_melody", True))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", bed,
                        "-filter_complex",
                        # voice is levelled first, then the music sits far under it and dips further while he talks
                        "[0:a]acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2,loudnorm=I=-12:TP=-1:LRA=7,aresample=44100,asplit=2[v][key];"
                        f"[1:a]aresample=44100,volume={cfg['music']}[m0];"
                        "[m0][key]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[m];"
                        "[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89,aresample=44100[a]", "-map", "0:v", "-map", "[a]",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out], check=True)
        os.remove(bed)
    else:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100",  # voice only, at full app loudness
                        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out], check=True)
    if cfg.get("speed", 1.0) != 1.0:  # slightly faster delivery, same voice pitch (atempo)
        sp = cfg["speed"]
        fast = out + ".fast.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-filter_complex",
                        f"[0:v]setpts=PTS/{sp}[v];[0:a]atempo={sp}[a]", "-map", "[v]", "-map", "[a]", "-r", str(FPS),
                        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", fast], check=True)
        os.replace(fast, out)
    for f in pieces + [end_card, lst]:
        os.remove(f)
    print("made", os.path.relpath(out, mv.ROOT))


if __name__ == "__main__":
    main(sys.argv[1])
