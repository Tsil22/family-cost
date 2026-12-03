"""Φτιάχνει το docs/ (σελίδα GitHub Pages) από το src/koina-exoda.html, το shim.js και το config.js.

python3 build.py
"""
import hashlib

FB = "https://www.gstatic.com/firebasejs/10.12.2/"
src = open("src/koina-exoda.html", encoding="utf8").read()
src = src.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', "")
import re
src = re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>\n?', "", src)
src = src.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n', "")

head = """<!doctype html>
<html lang="el"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#1f6f5c">
<meta name="description" content="Τα κοινά έξοδα και τα πάγια του σπιτιού, μαζί.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Έξοδα">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="stylesheet" href="fonts/manrope.css">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>
<script src="FB/firebase-app-compat.js"></script>
<script src="FB/firebase-auth-compat.js"></script>
<script src="FB/firebase-firestore-compat.js"></script>
<script src="config.js"></script>
<script src="shim.js"></script>
""".replace("FB/", FB)
i = src.index("<style>")
j = src.index("</style>") + len("</style>")
html = head + src[:j] + "\n</head><body>\n" + src[j:] + "\n</body></html>\n"
open("docs/index.html", "w", encoding="utf8").write(html)

shim = open("shim.js", encoding="utf8").read()
cfg = open("config.js", encoding="utf8").read()
open("docs/shim.js", "w", encoding="utf8").write(shim)
open("docs/config.js", "w", encoding="utf8").write(cfg)

# έκδοση cache = αποτύπωμα, ώστε κάθε αλλαγή να φτάνει στα κινητά
ver = hashlib.sha1((html + shim + cfg).encode()).hexdigest()[:10]
sw = open("src/sw.js", encoding="utf8").read().replace("__VER__", ver)
open("docs/sw.js", "w", encoding="utf8").write(sw)
print("docs/index.html", len(html), "bytes, sw", ver)
