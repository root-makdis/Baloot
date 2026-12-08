# Baloot-app: waar gaan we hem hosten?

Korte uitleg om samen te kiezen. Doel: **alles bij elkaar** en **de code verborgen**.

## Hoe het nu werkt

| Onderdeel | Waar | Zichtbaar voor |
|---|---|---|
| Website (één `index.html` + service worker + iconen, geen build-stap) | GitHub Pages, vanuit `root-makdis/Baloot` (branch `main`) | iedereen: de repository is **openbaar** |
| Gegevens (spellen, tafels, foto's, online-status, logboek) | Firebase Firestore, project `baloot-hy-alsryaan` | lezen: iedereen met de link · wijzigen: beperkt door Firestore Rules |
| Inloggen (de "code") | Firebase Authentication, één account | – |

De app is een statische PWA: hij praat in de browser rechtstreeks met Firebase. Er is geen eigen server.

## Belangrijk om te weten

- **Repository privé maken** verbergt de broncode op GitHub. GitHub Pages werkt dan alleen nog met een betaald account (GitHub Pro).
- **Wie de site mag openen, kan de HTML/JS altijd in zijn browser zien.** Echt verbergen kan alleen als de site **zelf** achter een login staat, dus een wachtwoord vóórdat er ook maar één bestand wordt geladen.
- Los daarvan wil ik in de app een inlogscherm met **spelerscode** en **beheercode**, en Firestore-regels die lezen alleen na inloggen toestaan. Dan zijn de gegevens beschermd, waar de site ook staat.

## Optie A: Firebase Hosting

- Site en gegevens staan in hetzelfde Firebase-project, dus **alles bij elkaar**. Gratis.
- Repository op GitHub **privé**. Een GitHub Action publiceert automatisch bij elke push naar `main`.
- **Nodig:** eenmalig een service-account-sleutel in Firebase aanmaken en als secret in GitHub zetten. Ik lever `firebase.json` en de workflow.
- **Nadeel:** de pagina zelf is niet afgeschermd. Iemand met de link ziet de code in zijn browser, maar zonder code geen gegevens.

## Optie B: Docker-server van je broer

- Een kleine container (nginx) serveert de bestanden, naast zijn andere containers. Repository **privé**.
- **De site zelf kan achter een login** (nginx basic-auth of zijn bestaande reverse proxy / SSO). Zonder wachtwoord laadt er niets, dus de code is **echt verborgen**.
- **Nodig van hem:** de container draaien, een (sub)domein met HTTPS koppelen (HTTPS is verplicht voor de PWA en Firebase-login) en dat domein toevoegen bij Firebase → Authentication → Authorized domains. Ik lever de `Dockerfile` + nginx-config. Automatisch bijwerken kan via een GitHub Action die een image naar zijn registry pusht, of via een pull op zijn server.
- **Nadeel:** de site hangt af van zijn server (uptime, updates). De gegevens blijven in Firebase, dus "alles bij elkaar" geldt maar half.

## Vragen voor je broer

1. Draait er een **reverse proxy met HTTPS** (bijv. Traefik, Nginx Proxy Manager, Caddy)? En is er een (sub)domein vrij?
2. Is er al een **login/SSO** voor zijn diensten (bijv. Authelia, Authentik, Cloudflare Access)? Dan kan de Baloot-site daar gewoon achter.
3. Hoe zet hij nu containers bij: zelf bouwen op de server, of images uit een **registry** (GHCR / Docker Hub)?
4. Moeten spelers de site ook buiten jullie thuisnetwerk kunnen openen? Dat is waarschijnlijk wel nodig, want jullie spelen op telefoons.

## Advies

- **Moet de code echt onzichtbaar zijn en heeft je broer al HTTPS + een login draaien?** Kies dan **optie B**.
- **Wil je het simpelst en gratis, zonder afhankelijk te zijn van een thuisserver?** Kies dan **optie A**, met het inlogscherm in de app.

In beide gevallen bouw ik eerst het inlogscherm met spelerscode en beheercode, en de strengere Firestore-regels.
