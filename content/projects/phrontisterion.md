---
title: "Phrontisterion"
org: "Museum of Old and New Art (Mona)"
location: "Hobart, Tasmania"
period: "2023 - 2026"
role: "Technical Lead"
summary: "Technical build, shelf-camera book tracking, and rare-book interactives for Mona's $100M underground library wing."
featured: true
weight: 1
hero_image: "/media/mona/mona-livebays-hero.jpg"
hero_alt: "Live Bays illuminated bookshelves inside Mona's Phrontisterion library"
hero_loop: "/media/mona/mona-livebays-loop.mp4"
stack:
  - "Computer Vision"
  - "Synthetic Data"
  - "LLMs"
  - "LiDAR"
  - "Projection Mapping"
  - "Tactile Hardware"
collaborators:
  - "Andy Perkins (ML pipeline architecture and primary pipeline engineering)"
  - "Edward Blake (Creative Director, co-author of Museum iD article)"
  - "Art Processors iOS and systems teams (capture, AR, and visionOS apps)"
  - "Fender Katsalidis (Architecture) and Mona Curatorial / Library teams"
  - "Photography: Jesse Hunniford / Mona / Art Processors"
links:
  - label: "Phrontisterion: Making Connections and Rethinking the Library (Museum iD, Oct 2026)"
    url: "https://museum-id.com/phrontisterion-rethinking-the-library/"
  - label: "Inside Mona's new $100m library (The Guardian, Jun 2026)"
    url: "https://www.theguardian.com/artanddesign/2026/jun/22/phrontisteriona-mona-hobart-david-walsh-library-book-collection-shakespeare-bowie"
  - label: "David Walsh expands his museum of old and new art (The Art Newspaper, Jun 2026)"
    url: "https://www.theartnewspaper.com/2026/06/21/a-multi-millionaire-on-a-mission-david-walsh-expands-his-museum-of-old-and-new-art"
  - label: "ABC News opening coverage (Jun 2026)"
    url: "https://www.abc.net.au/news/2026-06-21/mona-library-phrontisterion-david-walsh-opening/106824466"
  - label: "New library opens at Hobart's Mona (ArchitectureAU, Jun 2026)"
    url: "https://architectureau.com/articles/new-library-opens-at-hobarts-mona/"
  - label: "Mona: Phrontisterion (Indesignlive, 2026)"
    url: "https://www.indesignlive.com/projects/phrontisterion-mona"
  - label: "The Art of Getting Lost: David Walsh's Library Beneath the Earth (Time and Tide, 2026)"
    url: "https://www.timeandtide.info/post/the-art-of-getting-lost-david-walsh-s-library-beneath-the-earth"
  - label: "A library without Dewey (Art Processors)"
    url: "https://artprocessors.net/library-without-dewey"
---

{{< loop src="/media/mona/mona-livebays-loop.mp4" width="960" height="634" poster="/media/mona/mona-livebays-hero.jpg" caption="Live Bays: touching a book on the 15-metre wall illuminates its neighbours and surfaces context directly on the timber shelves. Video courtesy Mona / Art Processors." >}}

Phrontisterion is Mona's $100M library wing in Hobart, holding David Walsh's collection of roughly 30,000 books in an underground room with no Dewey numbers or fixed shelf order. I was technical lead at Art Processors, working with architects Fender Katsalidis, the builder, and Mona's library staff from early design through to opening on 22 June 2026, and I still lead support for the space.

Books in Phrontisterion are meant to be picked up and reshelved freely, so the library needed a way to track which book sits where without placing RFID tags into rare editions. Andy Perkins and I led the machine learning work to scale shelf-camera book identification from an initial 100-book prototype to 25,000 books. Andy built most of the production pipeline; I set technical direction and trained the models.

## Synthetic shelves and computer vision

Photographing 25,000 books across angles and gallery lighting by hand was impractical, so we built a synthetic data pipeline in Blender from roughly 300 physical book scans, generating 200,000 training images with varied perspective, shadow, wear, and shelf packing.

{{< loop src="/media/mona/mona-blender-synthetic-loop.mp4" width="610" height="396" poster="/media/mona/mona-blender-twin-vs-real.jpg" caption="Procedural Blender bay generation used to produce 200,000 synthetic book-spine training frames." >}}

Custom CNN spine classifiers trained on that synthetic set reached 94% average accuracy across six real-world test sets. For localisation, a fine-tuned YOLOv8m detector locates book spines at 99.0% precision and 98.8% recall. We exported the models to CoreML so Art Processors' iOS engineers could run them on iOS capture apps, AR tools, Mac host machines, and a visionOS demo.

{{< pair src1="/media/mona/mona-cv-spine-detection.jpg" cap1="Fine-tuned YOLOv8m spine detection running on live shelf imagery." src2="/media/mona/mona-blender-twin-vs-real.jpg" cap2="Synthetic Blender shelf twin compared against a real physical bay." >}}

In 2026 I rebuilt the LLM layer behind the library's internal cataloguing assistant, adding structured evaluation checks and grounded search so librarians can validate bibliographic data.

## Live Bays and The Dial

In the main room, Live Bays covers a 15-metre wall holding more than 2,500 books. LiDAR, overhead cameras, and calibrated projection mapping respond when a visitor reaches for a spine, illuminating related titles across the bay with no screens or glass in front of the shelves.

{{< loop src="/media/mona/mona-dial-loop.mp4" width="1280" height="720" poster="/media/mona/mona-dial.jpg" caption="The Dial: turning the brass wheel scrubs 1:1 scans of Shakespeare's First Folio and 60+ rare books." >}}

Next to the rare-book vitrines, The Dial displays 1:1 digital editions of more than 60 rare books and atlases, including Shakespeare's First Folio alongside the physical volume. Visitors turn a weighted brass wheel coupled to a 250,000-step rotary encoder, giving page scrubbing physical inertia instead of a touchscreen swipe.

{{< pair src1="/media/mona/mona-dial.jpg" cap1="The Dial in situ next to the rare-book collection. Photo: Jesse Hunniford / Mona / Art Processors." src2="/media/mona/mona-architecture-stairs.jpg" cap2="Underground library volume designed with Fender Katsalidis. Photo: Jesse Hunniford / Mona / Art Processors." >}}

After opening, Creative Director Edward Blake and I wrote up the build for [Museum iD](https://museum-id.com/phrontisterion-rethinking-the-library/).
