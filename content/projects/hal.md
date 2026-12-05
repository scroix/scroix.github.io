---
title: "HAL Systems"
org: "HAL Systems / Featherston House"
location: "Ivanhoe, Melbourne"
period: "2017 - 2022, 2026 - present"
role: "Lead Software Engineer"
summary: "Weather-predictive climate control platform built for Robin Boyd's 1960s Featherston House in Ivanhoe."
featured: true
weight: 4
hero_image: "/media/hal/hal-featherston-hero.jpg"
hero_alt: "Interior of Robin Boyd's 1960s Featherston House in Ivanhoe, Melbourne"
stack:
  - "Building Automation"
  - "Embedded Linux"
  - "Industrial I/O"
  - "Time-Series Telemetry"
  - "Predictive Control"
collaborators:
  - "Julian Featherston (Founder and hardware/building partner)"
  - "Vicky Featherston and Mary Featherston (Featherston House)"
links:
  - label: "Update for Mary Featherston's Iconic Featherston House (The Design Files, Jun 2018)"
    url: "https://thedesignfiles.net/2018/06/mary-featherstons-granny-flat"
  - label: "Featherston Studio / Two Feathers (ArchDaily, 2019)"
    url: "https://www.archdaily.com/912803/featherston-studio-two-feathers"
  - label: "HAL Systems raises $850,000 for AI climate control (SmartCompany)"
    url: "https://www.smartcompany.com.au/technology/emerging-technology/hal-systems-raises-850000-ai-climate-control-energy-savings/"
  - label: "A New Era For The Iconic Featherston House (The Design Files, Dec 2021)"
    url: "https://thedesignfiles.net/2021/12/homes-featherston-house-robin-boyd-ivanhoe"
---

{{< figure src="/media/hal/hal-featherston-hero.jpg" caption="Robin Boyd's 1960s Featherston House in Ivanhoe: open timber volume, single glazing, and high thermal mass." >}}

Featherston House, designed by Robin Boyd in the late 1960s for Grant and Mary Featherston, is an open-plan modernist house with high ceilings, single glazing, and almost no internal zoning. Standard fixed-setpoint thermostats perform poorly in a volume like that. Working with Julian Featherston from 2017 to 2022, I designed and built HAL's original software platform to run the house passively first and use mechanical conditioning only when needed.

## Adaptive comfort

HAL models occupant comfort against the ASHRAE-55 and EN-15251 adaptive standards, shifting the target temperature band with prevailing outdoor weather rather than holding a fixed 21 degrees year-round.

{{< pair src1="/media/hal/hal-dashboard-ui.jpg" cap1="Operator interface showing live room temperatures, operable vents, blinds, and forecast state." src2="/media/hal/hal-comfort-model.gif" cap2="ASHRAE-55 adaptive comfort model shifting indoor targets with seasonal weather." >}}

More than twelve environmental sensors across the house and site feed temperature, humidity, solar irradiance, wind speed, CO2, and soil moisture into Advantech ADAM-6017 and ADAM-6066 Modbus I/O modules and Raspberry Pi hosts running Flask and I2C drivers. Thirty-seven Nodel nodes coordinate the building's response: opening high louvres for night purging before a hot Melbourne day, dropping external blinds ahead of afternoon sun, and calling CoolMasterNet HVAC units only when passive cooling cannot hold the comfort band.

{{< pair src1="/media/hal/hal-system-schematic.jpg" cap1="Control architecture linking Modbus I/O, weather forecasts, Nodel nodes, and HVAC." src2="/media/hal/hal-grafana-prediction.jpg" cap2="InfluxDB and Grafana view comparing forecast thermal drift against observed room response." >}}

## Telemetry and current status

Every sensor stream logs into InfluxDB with Flux queries and Grafana dashboards, letting us check how the house behaved across Melbourne heatwaves and winter cold snaps.

HAL later raised $850,000 in commercial funding to bring adaptive climate control into commercial buildings. The original Featherston House installation is still running in 2026, and I returned in late 2026 with Julian to maintain and extend the Ivanhoe system.
