# Embraced

Party game for Android. Two modes:

- **Embraced (mafia)** — hidden roles, night by night. Play on one phone, or one phone per player over Wi-Fi.
- **Toss & Card** — toss a coin and get a random truth, secret or dare.

The app speaks English and Persian. Use the pill in the top right of the home screen to switch.

## Download the APK

Newest release: https://github.com/Metalic234/embraced-game/releases/latest

1. Open the link on your Android phone.
2. Download `embraced.apk`.
3. Open it and allow install from unknown sources if Android asks.
4. Install and open the app.

## How to play Embraced

Tap **Embraced**, then pick a mode.

**One phone**

1. Add every player (3 to 10).
2. Deal roles.
3. Pass the phone. Each player taps to see their role in secret.
4. Tap a player to take them out. The app finds the winner.

**Multilocal** (one phone per player)

1. Every phone goes on the same Wi-Fi or hotspot.
2. One player taps **Create a game**. That phone is the host and the teller. It shows the game address.
3. The others tap **Join a game** and pick the game on the list. If the list stays empty, type the address on the host screen.
4. Everyone presses **I am ready**. The host presses **Start the game**.
5. Each phone shows its own role. The host sees every role and runs the night.

The Imposters are called **Imposter** in English and **مافیا** in Persian.

## Run the code

```bash
npm install
npx expo start
```

Multilocal needs two real phones. It does not work in the web preview.

## Build an APK

```bash
npm run build:apk
```

This script:

1. builds the APK on EAS,
2. downloads the file,
3. makes a new GitHub release and uploads `embraced.apk` to it,
4. prints the download link.

It needs a GitHub token with repo access in `GITHUB_TOKEN`. The repo is read from `git remote origin`, or set `GITHUB_REPO=owner/repo`.
