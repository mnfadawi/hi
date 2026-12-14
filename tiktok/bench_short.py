#!/usr/bin/env python3
"""Vertical repair video (TikTok / Shorts / Reels) from a wide, fixed bench recording, without losing quality.

Usage: python3 tiktok/bench_short.py tiktok/clips/<plan>.json

The wide 1920x1080 shot is NOT zoomed: each part shows a 1080x1080 square cut straight from the recording
(pixel for pixel, so nothing gets blurry), under the all-caps headline, on a soft blurred copy of the shot.
Plan: {"id", "sources": [[path, offset], ...] (several recordings on one timeline: plan time = file time + offset),
       "hdr": true (iPhone HDR/HLG footage: tone-mapped to normal video, only the frames used), "headline", "music": 0.10, "end_seconds": 2.5,
       "parts": [{"from", "to", "speed", "x" (left edge of the square, 0-840), "label", "text",
                  "follow": true (orange FOLLOW pill at the top instead of the store tag),
                  "ambient": 1.0 (repair sound level; lower it for big speed-ups)}]}
"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw
import make_videos as mv
import talking_clip
from repair_edit import atempo, dur

W, H, FPS = mv.W, mv.H, mv.FPS
# the square video starts just under the headline (see vtop)
# iPhone HDR (HLG) -> normal (SDR) video, so colors don't look washed out on phones that play SDR
TONEMAP = ("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,"
           "zscale=t=bt709:m=bt709:r=tv,format=yuv420p,")


def locate(plan, t):
    """Which recording a plan time is in, and the time inside that file."""
    srcs = plan.get("sources") or [[plan["source"], 0]]
    path, off = max((s for s in srcs if s[1] <= t + 1e-6), key=lambda s: s[1])
    return os.path.join(mv.HERE, path), t - off


def ff(*a):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)


def vtop(headline):
    """The square video starts just under the headline box."""
    return talking_clip.hook_layer(headline).getbbox()[3] + 20


def overlay(path, headline, label, text, follow):
    VTOP = vtop(headline)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    img.alpha_composite(talking_clip.top_follow_layer() if follow else talking_clip.top_tag())
    img.alpha_composite(talking_clip.hook_layer(headline))
    if text:  # step label on the top of the square (the empty mat), clear of the hands and phone
        d = ImageDraw.Draw(img)
        fnt, lines, size = mv.fit(mv.parse(text), "ExtraBold", 54, W - 200, 140)
        lh = size * 1.15
        widths = [sum(fnt.getlength(w) for w, _ in ln) + fnt.getlength(" ") * (len(ln) - 1) for ln in lines]
        bw, bh = max(widths) + 60, len(lines) * lh + 36
        y0 = VTOP + 30 + (60 if label else 0)
        if label:
            lf = mv.font("Black", 40)
            lw = lf.getlength(label)
            d.rounded_rectangle((W / 2 - lw / 2 - 24, y0 - 64, W / 2 + lw / 2 + 24, y0 - 8), 16, fill=mv.ORANGE)
            d.text((W / 2 - lw / 2, y0 - 60), label, font=lf, fill=mv.WHITE)
        d.rounded_rectangle((W / 2 - bw / 2, y0, W / 2 + bw / 2, y0 + bh), 22, fill=(17, 17, 17, 215))
        mv.draw_lines(img, lines, fnt, size, W / 2, y0 + 16, 10, line_gap=1.15)
    img.save(path)


def part(plan, p, headline, tmp, i):
    src, a = locate(plan, p["from"])
    b, sp = a + (p["to"] - p["from"]), p.get("speed", 1.0)
    tm = TONEMAP if plan.get("hdr") else ""
    d = (b - a) / sp
    ovl = os.path.join(tmp, f"o{i}.png")
    overlay(ovl, headline, p.get("label"), p.get("text"), p.get("follow"))
    x = int(p.get("x", 420))
    amb = p.get("ambient", 1.0 if sp <= 1.5 else 0.45)
    out = os.path.join(tmp, f"p{i:02d}.mp4")
    ff("-ss", str(a), "-to", str(b), "-i", src, "-i", ovl, "-filter_complex",
       f"[0:v]setpts=PTS/{sp},fps={FPS},{tm}split[s1][s2];"
       f"[s1]scale=-2:{H},crop={W}:{H},boxblur=30:2,eq=brightness=-0.22:saturation=0.75[bg];"
       f"[s2]crop=1080:1080:{x}:0[fg];[bg][fg]overlay=0:{vtop(headline)}[v0];[v0][1:v]overlay=0:0,setsar=1[v];"
       f"[0:a]{atempo(sp)},volume={amb},aresample=44100[a]",
       "-map", "[v]", "-map", "[a]", "-t", f"{d:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ac", "2", out)
    return out


def end_card(tmp, secs):
    png = os.path.join(tmp, "end.png")
    end = json.load(open(os.path.join(mv.HERE, "videos.json")))["end"]
    img = mv.background(0); mv.render_slide(img, dict(end, seconds=secs), 5, 0, 1, ""); img.convert("RGB").save(png)
    out = os.path.join(tmp, "end.mp4")
    ff("-loop", "1", "-i", png, "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", f"{secs}", "-r", str(FPS),
       "-vf", "format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-c:a", "aac", "-ac", "2", out)
    return out


def main(path):
    plan = json.load(open(path))
    out = os.path.join(mv.OUT, plan["id"] + ".mp4")
    with tempfile.TemporaryDirectory() as tmp:
        parts = [part(plan, p, plan["headline"], tmp, i) for i, p in enumerate(plan["parts"])]
        parts.append(end_card(tmp, plan.get("end_seconds", 2.5)))
        lst = os.path.join(tmp, "l.txt")
        open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
        total = sum(dur(p) for p in parts)
        import music
        bed = music.make(total, os.path.join(tmp, "m.wav"))
        ff("-f", "concat", "-safe", "0", "-i", lst, "-i", bed, "-filter_complex",
           f"[1:a]volume={plan.get('music', 0.10)}[m];[0:a][m]amix=inputs=2:duration=first:normalize=0,"
           "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]",
           "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out)
    print("made", os.path.relpath(out, mv.ROOT), f"{total:.1f}s")


if __name__ == "__main__":
    main(sys.argv[1])
