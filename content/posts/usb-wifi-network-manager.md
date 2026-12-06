---
title: "USB Wi-Fi Network Manager : le routage réseau du Mac, dans la barre des menus"
slug: usb-wifi-network-manager
date: 2026-12-06
category: Productivité
tags: [macos, wi-fi, routage, partage de connexion, point d'accès, open source]
excerpt: "Choisir quelle connexion le Mac utilise et laquelle il partage, en traçant des flèches. Wi-Fi, Ethernet, clé USB, iPhone ou Android au câble : sans extension noyau, SIP activé."
logo: usb-wifi-network-manager
platforms: [mac]
icon: wifi
source: https://github.com/arielbaz/netgear-a6210-macos-ap
sourceLabel: github.com/arielbaz/netgear-a6210-macos-ap
---

Sur un Mac, le réseau se règle en deux endroits qui ne se parlent pas : Réglages Réseau pour choisir la connexion, Partage Internet pour la redistribuer. Dès qu'on veut quelque chose d'un peu moins standard (partager la 4G d'un Android branché au câble, faire un répéteur Wi-Fi, utiliser une deuxième carte Wi-Fi), macOS n'a plus de réponse.

**USB Wi-Fi Network Manager** est mon projet open source pour combler ce trou. C'est une app de barre des menus qui fait du **routage réseau sur le Mac** : on choisit quelle connexion le Mac utilise en premier et laquelle il partage, entre son Wi-Fi, l'Ethernet, des clés Wi-Fi USB et les téléphones branchés au câble.

Tout tourne en **espace utilisateur** et en DriverKit : aucune extension noyau, le SIP reste activé. C'est encore **expérimental**, et je le dis tout de suite.

## Ce qu'il fait

- **Des flèches entre les connexions** : on dessine qui entre et qui sort. Une flèche de l'Ethernet vers la clé USB, et la clé partage l'Ethernet. Pas de ligne de commande.
- **Point d'accès ou répéteur** avec une clé Wi-Fi USB : elle diffuse un réseau et partage la connexion du Mac, avec DHCP, NAT, WPS et un QR code à scanner. Wi-Fi du Mac en entrée, clé en sortie : c'est un répéteur. Jusqu'à 127 appareils.
- **La clé USB comme deuxième carte Wi-Fi** : elle rejoint un réseau (WPA2, WPA3) et reçoit son adresse en DHCP, sans toucher au Wi-Fi du Mac.
- **iPhone au câble** : macOS gère la connexion lui-même, l'app l'affiche et s'en sert comme entrée.
- **Android au câble** (expérimental) : macOS ne parle pas RNDIS, le protocole de partage USB de Samsung et de beaucoup d'Android. L'app le parle à sa place, et l'Internet du téléphone arrive sur l'interface « Network Manager ». Essayé avec un Galaxy S20 FE.
- **Le Wi-Fi intégré du Mac qui diffuse** (expérimental, onglet Avancé) : quand Internet arrive par un câble ou une clé, le Wi-Fi du Mac devient le point d'accès.

## Comment ça marche, en coulisses

Pour le partage, l'app fait la même chose que le Partage Internet d'Apple, mais en dehors de lui : deux interfaces virtuelles reliées entre elles, un sous-réseau à part (`192.168.77.0/24`), le NAT du pare-feu `pf` de macOS et un serveur DHCP intégré au pilote. Le réseau diffusé peut porter le même nom et le même mot de passe que le Wi-Fi du Mac.

Pour la clé, le pilote vient du monde Linux (`mt76`) et de [mt76-osx](https://github.com/mt76-osx/mt76-osx), porté en espace utilisateur, avec hostapd pour le point d'accès et wpa_supplicant pour le mode carte.

:::tip Le Pro-Tip ARIBAZ — le Wi-Fi du Mac ne fait pas les deux à la fois
La puce Wi-Fi intégrée ne sait pas recevoir et diffuser en même temps, quelle que soit la bande. Pour un vrai répéteur (le Wi-Fi de la maison en entrée, un nouveau réseau en sortie), il faut une clé Wi-Fi USB en plus. Le Wi-Fi intégré ne diffuse que si Internet arrive par un câble ou par une clé.
:::

## Les clés compatibles

- **Netgear A6210** (puce MediaTek MT7612U) : modes carte et point d'accès fonctionnels.
- **Autres clés MT76x2U** (Asus USB-AC55, Alfa AWUS036ACM, TP-Link TL-WDN6200…) : reconnues, pas encore testées.

## Les limites, dites franchement

- **Pas une « vraie » carte Wi-Fi pour macOS.** Apple ne laisse pas un pilote tiers apparaître comme carte Wi-Fi : pas de menu Wi-Fi natif pour la clé. Le seul chemin public la présente comme une carte Ethernet.
- **L'extension DriverKit n'est signée qu'en développement** : elle n'est pas encore distribuable. Le partage Android et la carte visible dans Réglages Réseau en dépendent.
- **En mode carte, le débit en réception reste sous celui du Wi-Fi du Mac.**
- **127 clients au maximum**, et la forte charge n'est pas testée.
- **Mac Apple silicon uniquement.**

## Mise en place

1. Télécharge le paquet `.pkg` depuis la page [Releases du projet](https://github.com/arielbaz/netgear-a6210-macos-ap/releases).
2. Le paquet n'est pas signé : au premier lancement, clic droit sur le fichier puis **Ouvrir**.
3. Branche la clé (ou le téléphone), ouvre l'app dans la barre des menus et trace tes flèches.

Pour compiler soi-même, il faut Xcode et `openssl@3` de Homebrew : les commandes sont dans le README du dépôt.

## Verdict

C'est l'outil que je voulais avoir : un seul endroit pour dire au Mac d'où vient Internet et à qui il le redistribue, sans désactiver la sécurité du système. Il est jeune, mais il fait déjà d'un Mac et d'une clé Wi-Fi USB un point d'accès complet.

**Code source et téléchargement :** [github.com/arielbaz/netgear-a6210-macos-ap](https://github.com/arielbaz/netgear-a6210-macos-ap)
