---
name: Marvel Watch Planner
description: A charcoal cinema planner with a numbered watchlist and a live time budget.
colors:
  paper: "#0e0e11"
  panel: "#1a1a1f"
  line: "#303036"
  ink: "#faf9f7"
  dim: "#b0afb9"
  red: "#db1727"
  mint: "#6dddaf"
  amber: "#ffbe67"
typography:
  display:
    fontFamily: "Barlow, sans-serif"
    fontSize: "clamp(64px, 6.15vw, 88px)"
    fontWeight: 800
    lineHeight: 0.91
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "16px"
    lineHeight: 1.45
  title:
    fontSize: "21px"
    letterSpacing: "-0.025em"
    lineHeight: 1.22
  label:
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.02em"
rounded:
  tag: "5px"
  poster: "6px"
  button: "8px"
  stepper: "10px"
  panel: "16px"
spacing:
  row: "23px"
  panel: "26px"
components:
  save:
    backgroundColor: "{colors.red}"
    textColor: "#ffffff"
    rounded: "{rounded.button}"
    width: "100%"
  save-hover:
    backgroundColor: "#ed2030"
  saved:
    backgroundColor: "#29262a"
  change:
    rounded: "{rounded.button}"
    padding: "0 16px"
  add:
    rounded: "{rounded.button}"
    padding: "0 12px"
  stepper:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.stepper}"
    padding: "5px"
  budget:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
  tag:
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    padding: "3px 8px"
  watched:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.paper}"
    size: "25px"
  navigation:
    textColor: "#d6d5db"
---

# Design System: Marvel Watch Planner

## Overview

**Creative North Star: Cinema programme**

A wide film still and condensed title identify the next watch. Below the still, a numbered list pairs each poster with a short, spoiler-free reason to watch.

The time budget stays beside the list on wide screens. As viewers check off titles, the remaining runtime and the time they have to spare update together.

**Key characteristics**

- A dark fade behind the title keeps lettering legible across different backdrops.
- Thin dividers preserve the reading order between posters.
- A star bookmark and a moving highlight identify watchlist actions. The save button matches each event’s colors.

## Colors

Charcoal surfaces and warm white text leave room for the artwork. Use muted grey for dates and durations. Mint marks watched titles and a plan that fits. Amber signals a shortfall.

## Typography

Use the bundled Barlow Condensed face for the uppercase target and two-digit row numbers. Set the watchlist heading at 29px and keep reasons within 49ch. Use tabular numerals for changing totals.

## Layout

Centre the page at 88% width, capped at 1120px. The 340px budget column sticks 20px from the top. At 1000px it narrows to 290px. At 800px the panel moves above the list and scrolls with the page. At 600px hide row numbers, shrink posters to 60 × 90px and place the hours beside the panel heading. At 370px hide the clock and let the section heading wrap.

## Elevation & Depth

Use subtle borders and lighter charcoal for panels. Dialogs dim the page behind them. Reserve colored glows for events and watchlist controls.

## Shapes

Crop posters to 2:3. Keep the watched control circular and the tags nearly square. Give the budget panel the largest corner radius.

## Components

- **Navigation** pairs help with My watchlist. On phones, keep the icons and count visible.
- **Watchlist rows** show the title, Essential or Extra tag, metadata and reason. Checking a row dims its artwork and details to 65% opacity.
- **Time budget** accepts typed hours and half-hour steps. Pair the meter with an icon and a written time difference. Disable each step at its limit.
- **Actions** use outlines for Change title and Add. After saving, a check marks View watchlist. Changes bring back the brighter Update watchlist action. Keyboard focus uses a 3px blue outline with a 4px offset.

## Do's and Don'ts

### Do

- **Do** keep the target runtime beside its title and the remaining watchlist runtime in the budget panel.
- **Do** show the time shortfall in words even when the meter is full.

### Don't

- **Don't** hide essentials when the viewer has too little time.
- **Don't** animate the meter when reduced motion is enabled.
