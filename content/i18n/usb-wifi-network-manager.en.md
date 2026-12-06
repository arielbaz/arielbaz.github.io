---
title: "USB Wi-Fi Network Manager: network routing for the Mac, in the menu bar"
excerpt: "Pick which connection the Mac uses and which one it shares by drawing arrows. Wi-Fi, Ethernet, a USB adapter, an iPhone or Android by cable: no kernel extension, SIP stays on."
---

On a Mac, networking lives in two places that don't talk to each other: Network settings to pick a connection, Internet Sharing to pass it on. As soon as you want something a little less standard (sharing the mobile data of an Android plugged in by cable, building a Wi-Fi repeater, using a second Wi-Fi card), macOS has no answer.

**USB Wi-Fi Network Manager** is my open-source project to fill that gap. It's a menu bar app that does **network routing on the Mac**: you choose which connection the Mac uses first and which one it shares, across its Wi-Fi, Ethernet, USB Wi-Fi adapters and phones connected by cable.

Everything runs in **user space** and DriverKit: no kernel extension, SIP stays on. It's still **experimental**, and I'd rather say so upfront.

## What it does

- **Arrows between connections**: you draw what comes in and what goes out. An arrow from Ethernet to the USB adapter, and the adapter shares Ethernet. No command line.
- **Access point or repeater** with a USB Wi-Fi adapter: it broadcasts a network and shares the Mac's connection, with DHCP, NAT, WPS and a QR code to scan. Mac Wi-Fi in, adapter out: that's a repeater. Up to 127 devices.
- **The USB adapter as a second Wi-Fi card**: it joins a network (WPA2, WPA3) and gets its address by DHCP, without touching the Mac's own Wi-Fi.
- **iPhone by cable**: macOS handles the connection itself, the app shows it and uses it as an input.
- **Android by cable** (experimental): macOS doesn't speak RNDIS, the USB tethering protocol used by Samsung and many Android phones. The app speaks it instead, and the phone's Internet arrives on the "Network Manager" interface. Tried with a Galaxy S20 FE.
- **The Mac's built-in Wi-Fi broadcasting** (experimental, Advanced tab): when Internet comes in by cable or through an adapter, the Mac's Wi-Fi becomes the access point.

## How it works under the hood

For sharing, the app does what Apple's Internet Sharing does, but outside of it: two virtual interfaces linked together, a separate subnet (`192.168.77.0/24`), NAT through macOS's `pf` firewall and a DHCP server built into the driver. The broadcast network can use the same name and password as the Mac's Wi-Fi.

For the adapter, the driver comes from the Linux world (`mt76`) and from [mt76-osx](https://github.com/mt76-osx/mt76-osx), ported to user space, with hostapd for the access point and wpa_supplicant for card mode.

:::tip The ARIBAZ Pro-Tip — the Mac's Wi-Fi can't do both at once
The built-in Wi-Fi chip can't receive and broadcast at the same time, on any band. For a real repeater (home Wi-Fi in, a new network out), you need a USB Wi-Fi adapter as well. The built-in Wi-Fi only broadcasts when Internet comes in by cable or through an adapter.
:::

## Compatible adapters

- **Netgear A6210** (MediaTek MT7612U chip): card and access point modes work.
- **Other MT76x2U adapters** (Asus USB-AC55, Alfa AWUS036ACM, TP-Link TL-WDN6200…): recognised, not tested yet.

## The limits, honestly

- **Not a "real" Wi-Fi card for macOS.** Apple doesn't let a third-party driver appear as a Wi-Fi card: no native Wi-Fi menu for the adapter. The only public path presents it as an Ethernet card.
- **The DriverKit extension is development-signed only**: it can't be distributed yet. Android tethering and the card showing up in Network settings depend on it.
- **In card mode, receive speed stays below the Mac's own Wi-Fi.**
- **127 clients at most**, and heavy load is untested.
- **Apple silicon Macs only.**

## Getting started

1. Download the `.pkg` from the project's [Releases page](https://github.com/arielbaz/netgear-a6210-macos-ap/releases).
2. The package isn't signed: the first time, right-click the file and choose **Open**.
3. Plug in the adapter (or the phone), open the app from the menu bar and draw your arrows.

To build it yourself you need Xcode and Homebrew's `openssl@3`: the commands are in the repository's README.

## Verdict

It's the tool I wanted: one place to tell the Mac where Internet comes from and who it passes it on to, without turning off the system's security. It's young, but it already turns a Mac and a USB Wi-Fi adapter into a full access point.

**Source code and download:** [github.com/arielbaz/netgear-a6210-macos-ap](https://github.com/arielbaz/netgear-a6210-macos-ap)
