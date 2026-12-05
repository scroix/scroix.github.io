---
title: "Maestro"
org: "Museums of History NSW"
location: "Museum of Sydney"
period: "2023"
role: "Technical Lead"
summary: "Gesture-driven conducting room at the Museum of Sydney for the Sydney Opera House's 50th anniversary."
featured: true
weight: 2
hero_image: "/media/maestro/maestro-conducting-hero.jpg"
hero_alt: "Visitors conducting responsive golden light ribbons across the curved Maestro projection wall"
hero_loop: "/media/maestro/maestro-conducting-loop.mp4"
stack:
  - "Gesture Tracking"
  - "Real-Time Graphics"
  - "Interactive Audio"
  - "Projection Mapping"
collaborators:
  - "Art Processors design, sound, and creative production teams"
  - "Museums of History NSW (The People's House: Sydney Opera House at 50)"
  - "Photography: Declan May"
links:
  - label: "The People's House: Sydney Opera House at 50 (Art Processors)"
    url: "https://artprocessors.net/projects/peoples-house-sydney-opera-house-50"
---

{{< loop src="/media/maestro/maestro-conducting-loop.mp4" width="1280" height="720" poster="/media/maestro/maestro-conducting-hero.jpg" caption="Visitors conducting layered orchestral stems and real-time particle ribbons across the curved wall." >}}

Maestro was the central interactive inside *The People's House: Sydney Opera House at 50* at the Museum of Sydney, which opened in June 2023. The room lets visitors conduct an orchestral score together with no instructions, floor markings, or wearables, whether one person walks in or a dozen.

I was technical lead on Maestro, building the sensor tracking, audio bridge, and multi-projector calibration on site.

## Two zones, one score

We split the floor into two tracking zones under overhead Azure Kinect sensors so multiple visitors would not compete over the same musical parts. Visitors in the front Maestro zones control melody, harmony, and rhythm stems directly. Visitors in the rear Impressionist zones drive overall orchestral volume and visual intensity through broader body velocity.

Inside TouchDesigner, I wrote a custom bridge converting smoothed skeletal velocity, hand height, and dwell state into continuous OSC streams for Ableton Live. Keeping musical quantisation inside Ableton let rapid arm movements respond immediately while landing on the beat.

{{< figure src="/media/maestro/maestro-bts-projection-grid.jpg" caption="7800x1920 curved projection warp and blend alignment in MadMapper. Photo: Declan May." >}}

## Warping 7800 pixels onto a curve

Visuals rendered live in TouchDesigner and ran through MadMapper across a curved 7800x1920 pixel wall. I commissioned the room on site from a folding table in front of the projection, tuning blend masks, Kinect occlusion margins, and Ableton limiter curves while museum staff walked through to test multi-person cases.
