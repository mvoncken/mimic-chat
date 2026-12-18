---
title: Mimic dice chat
description: Shared chat and dice log for your table. Shows rolls from Standard Dice Roller and more.
author: GM Sparks (M. Voncken)
image: https://mimic-chat.friendlymimic.com/screenshot-1.png
icon: https://mimic-chat.friendlymimic.com/icon.svg
tags:
  - dice
  - automation
manifest: https://mimic-chat.friendlymimic.com/manifest.json
learn-more: https://mimic-chat.friendlymimic.com/
---

# Mimic dice chat

Roll20 and Foundry have a built-in chat panel that extensions publish dice rolls and events to. Owlbear Rodeo has no equivalent.

Mimic dice chat fills that gap: primarily a **dice log**, secondarily a chat. Your dice rolls appear here automatically.

You can also directly roll dice with Roll20 notation, and save them as macros, including surrounding text.

![Mimic dice chat](https://mimic-chat.friendlymimic.com/screenshot-1.png)

## Features

- Rolls from Owlbear Rodeo Dice, Dice+, Owl20, Battle System Bones and Friends, and ShadowDarklings Roller show up automatically
- Room chat with Markdown and images
- Inline dice using the [Roll20 dice specification](https://help.roll20.net/hc/en-us/articles/360037773133-Dice-Reference#DiceReference-Roll20DiceSpecification): `[1d20+4]`, `[4d6kh3]`, `[5d10>7]`, or just type `2d6`
- Macros: save a roll or message and run it with `/name`
- Open API so any extension can post to the log

## How to use

Open the chat from the toolbar. Type a message and press Enter, or type `/h` for a quick reference card.

Player help: [mimic-chat.friendlymimic.com/help](https://mimic-chat.friendlymimic.com/help)

## Support

Ask on the [Owlbear Rodeo Discord](https://discord.gg/u5RYMkV98s), or message `@vonck7` on Discord.

## Credits

- Dice rolling by [dice-roller-parser](https://github.com/BTMorton/dice_roller)
- Markdown by [marked](https://marked.js.org)
