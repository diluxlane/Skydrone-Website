# Skydrone — Website

A Zyberlane concept project: a drone aerial video and photography studio site, built from a design reference and recreated by Zyberlane. Single-page static site with GSAP ScrollTrigger motion and Lenis smooth scrolling.

**Live:** https://skydrone-website-zyberlane.vercel.app

![Hero](screenshot-hero.png)

## What is in it

- Hero with a drone flying over a mountain range at sunset, a three-service strip (Aerial Photography, Aerial Videography, Live Mapping) and the two hero calls to action.
- About Skydrone with the certification list (FAA, CAA, EASA, CASA) and the 5+ / 3K+ / 98% counters.
- Skydrone Fleet with a four-drone tab switcher and the four feature blocks around the drone.
- Skydrone Projects (three case cards, each opening a detail panel), Skydrone Shots gallery wall with parallax stills, Why Skydrone, Skydrone Pricing, Skydrone Pilots with skill bars, Skydrone Stories testimonials and the Skydrone Booking form (demo only, sends nothing).
- Footer carries "Presented by Zyberlane" and a credits card with credits, terms, privacy and copyright.

## Motion

GSAP ScrollTrigger plus Lenis smooth scrolling: brand loader, hero line reveal, section headline line reveals, scroll reveals, clip-path image reveals, counters, skill bars, gallery parallax and a hero image drift. All of it collapses to static layout under `prefers-reduced-motion`.

## Stack

Plain HTML, CSS and JavaScript. GSAP and Lenis are vendored next to the page. Images are WebP with a width ladder and `srcset`; every file sits at the repository root so the site deploys as plain static files.

## Notes

Independent concept project. Not affiliated with, commissioned by or endorsed by any other studio. Photography is free-licence stock plus studio renders; the booking form is a demonstration.

## Credit

Skydrone concept project, recreated by Zyberlane. Design adapted by Zyberlane.

Presented by Zyberlane.
