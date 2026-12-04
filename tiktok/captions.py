#!/usr/bin/env python3
"""Write tiktok/CAPTIONS.md: a ready-to-paste caption for every video for TikTok, Instagram and YouTube."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(HERE, "videos.json")))

SHOP = ["📍 Phone ElectriK · 3025 Artesia Blvd STE 101, Torrance, CA 90504",
        "📞 Call or text (323) 348-6756",
        "🕘 Mon–Sat 9AM–8PM · Sun 10AM–6PM",
        "🚶 No appointment needed · 🛡️ 90-day warranty on every repair"]
LOCAL = "#phoneelectrik #torrance #southbay #redondobeach #gardena #lomita #carson #phonerepair"

GROW = "👉 Follow, like, comment & share for more phone tips"
GROW_YT = "🔔 Subscribe, like, comment & share for more phone tips"
TIKTOK_END = "📍 Phone ElectriK · 3025 Artesia Blvd STE 101, Torrance, CA 90504\n🛡️ 90-day warranty · 🚶 Walk-ins welcome"

out = ["# Captions for every video",
       "",
       "Copy the box for the platform you're posting on. Every caption ends with the shop's info and hashtags.",
       "On TikTok and Instagram, always tag the location **Phone ElectriK, Torrance**.",
       ""]
def local(caption):
    """Start every caption with Torrance so the apps (and people) see it's a local shop."""
    return caption if "Torrance" in caption[:70] else "📍Torrance · " + caption


for v in data["videos"]:
    v = dict(v, caption=local(v["caption"]))
    # Instagram and TikTok allow 5 hashtags: 2 about the topic + #torrance #southbay #phonerepair
    topic = [t for t in v["tags"].split() if t not in ("#torrance", "#southbay", "#phonerepair", "#phoneelectrik")]
    tags = " ".join((topic[:2] + ["#torrance", "#southbay", "#phonerepair"])[:5])
    # YouTube allows more (it ignores all hashtags past 15): every topic tag + all local tags + #shorts
    yt_tags = " ".join(list(dict.fromkeys(topic + LOCAL.split() + ["#iphonerepair", "#screenrepair", "#losangeles"]))[:14] + ["#shorts"])
    # a plain-text caption file next to each video, with the same name: 01-water-damage.mp4 -> 01-water-damage.txt
    line = "-" * 40
    open(os.path.join(HERE, "out", v["id"] + ".txt"), "w").write("\n".join([
        f"VIDEO: {v['id']}.mp4", f"TOPIC: {v['title']}",
        "📍 When posting: tap Add location → Phone ElectriK, Torrance", "",
        line, "TIKTOK (caption)", line,
        v["caption"], "", GROW, "", TIKTOK_END, "", tags, "",
        line, "INSTAGRAM REELS (caption)", line,
        v["caption"], "", GROW, "", *SHOP, "", tags, "",
        line, "YOUTUBE SHORTS", line,
        "TITLE:", f"{v['title']} #shorts", "", "DESCRIPTION:",
        v["caption"], "", GROW_YT, "", *SHOP, "🌐 phoneelectrik.com", "", yt_tags, ""]))
    out += [f"## {v['id']}.mp4: {v['title']}", "",
            "**TikTok**", "```", v["caption"], "", GROW, "", TIKTOK_END, "", tags, "```",
            "**Instagram Reels**", "```", v["caption"], "", GROW, "", *SHOP, "", tags, "```",
            "**YouTube Shorts**", "",
            "Title:", "```", f"{v['title']} #shorts", "```",
            "Description:", "```", v["caption"], "", GROW_YT, "", *SHOP, "🌐 phoneelectrik.com", "", yt_tags, "```", ""]
open(os.path.join(HERE, "CAPTIONS.md"), "w").write("\n".join(out))
print("wrote CAPTIONS.md for", len(data["videos"]), "videos")
