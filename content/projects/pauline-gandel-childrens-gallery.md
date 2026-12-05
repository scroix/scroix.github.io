---
title: "Pauline Gandel Children's Gallery"
org: "Museums Victoria"
location: "Melbourne Museum"
period: "2017"
role: "Lead Technician"
summary: "Permanent under-fives gallery at Melbourne Museum, including a three-projector mirrored disco, capacitive drum machine, and Nodel show control."
featured: false
weight: 12
award_short: "2017 Melbourne Awards, VPDA & MAGNA Winner"
awards:
  - "2017 Melbourne Awards Winner (Contribution to Community)"
  - "2017 Victorian Premier's Design Awards Winner (Communication Design)"
  - "2017 MAGNA Winner (Large Museums, Permanent Exhibitions)"
hero_image: "/media/museums-victoria/mv-childrens-gallery-hero.jpg"
hero_alt: "Children dancing across the illuminated three-projector mirrored disco floor in the Pauline Gandel Children's Gallery"
stack:
  - "Capacitive Sensing"
  - "Projection Sync"
  - "Real-Time 3D"
  - "Hardware I/O"
  - "Show Control"
collaborators:
  - "Museums Victoria Multimedia Engineering, Exhibition Design, and Early Childhood teams"
  - "Photography: John Gollings"
links:
  - label: "Pauline Gandel Children's Gallery walkthrough (YouTube)"
    url: "https://www.youtube.com/watch?v=x_WbUBVbPpo"
---

{{< figure src="/media/museums-victoria/mv-childrens-gallery-hero.jpg" caption="The mirrored Camouflage Disco floor in full swing at Melbourne Museum. Photo: John Gollings." >}}

The Pauline Gandel Children's Gallery is a permanent $1M+ space at Melbourne Museum for children aged zero to five. In 2017 it won a Melbourne Award, a Victorian Premier's Design Award for Communication Design, and a Museums and Galleries National Award (MAGNA) for Permanent Exhibitions.

I worked across assembly, AV integration, Nodel show control, and custom interactive exhibits. Designing for under-fives leaves no room for written instructions or fragile controls, and exhibits take constant multi-child use.

## Three-projector mirrored disco

The centrepiece is a circular mirrored dance floor where floor projections and theatrical lighting cycle through visual themes. I integrated the three-projector floor blend and contact-closure lighting and video synchronisation so projection transitions and lighting cues stayed locked across the angled mirror walls without drift.

{{< figure src="/media/museums-victoria/mv-cg-disco-commissioning.jpg" compact="true" caption="Commissioning inside the three-projector mirrored disco during calibration before opening." >}}

## Hands-on exhibits

Alongside the disco and site-wide Nodel control, I built a capacitive drum machine with Python and an Adafruit `MPR121` touch controller embedded directly into solid timber joinery, avoiding moving switches or fragile membranes. I also added multi-touch input handling to a Unity Pepper's-ghost colour-book combining physical storybook pages with layered optical projection so multiple children could interact at once without locking up the state.

Wiring every exhibit into Nodel from day one let floor staff bring the gallery up and down on one schedule and spot projector lamp or player faults before morning school groups arrived.
