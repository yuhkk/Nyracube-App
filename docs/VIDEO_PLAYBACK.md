# YouTube playback / YouTube-Wiedergabe

Nyracube uses YouTube’s official embedded player. YouTube decides whether an anonymous or embedded session may play a video. A “Sign in to confirm you are not a bot” prompt cannot be switched off by the app. The reason for a particular challenge cannot be determined from the screenshot alone.

## If a video is blocked

- A player error reveals **Watch in browser player** below the affected video. It opens the same video, with the playback time if the API supplied one, using the device browser’s Custom Tab where supported.
- The original player’s sign-in and help links are delegated to the browser for supported YouTube/Google destinations. Google sign-in is not hosted in Nyracube’s own WebView.
- Use your normal browser account if YouTube requests sign-in. A browser session may already be signed in; a login in the separate YouTube app does not imply that the app’s embedded WebView is signed in.
- Browser sign-in does not transfer cookies back into the embedded player. You can watch in the browser player and return to Nyracube afterwards.
- The browser is responsible for authentication and YouTube’s checks. They can still appear there. Nyracube does not spoof verification, extract cookies, use a proxy or download streams.

Your existing video bookmarks remain stored in Nyracube. New bookmark capture and in-app bookmark controls belong to the embedded player and are not connected to the browser page.

## Deutsch

Bei blockierter Wiedergabe erscheint **Im Browser-Player ansehen**. Der gleiche Film öffnet sich über den Browser, möglichst als Tab innerhalb der App. Dort kann eine vorhandene Browser-Anmeldung genutzt oder die reguläre Google-Anmeldung durchgeführt werden. Bei fehlender Unterstützung kann stattdessen der normale Browser oder die YouTube-App öffnen.

Die App kann YouTubes Bot-Prüfung nicht abschalten. Die Anmeldung im Browser meldet den eingebetteten Player nicht automatisch an. Bestehende Lesezeichen bleiben erhalten; die Lesezeichensteuerung der App ist nicht mit dem Browser-Player verbunden.

## Validation scope

URL/account/help allowlists and the actual native browser launcher are tested with Android intent/activity doubles. The production HTML is tested in Chromium with a simulated YouTube API, including blocked-player recovery and the existing normal playback UI. The APK is compiled against Android API 35 and signed with the existing update key. A real Android browser, Google login and YouTube verification were **not exercised** in the development environment.

Primary documentation: https://developer.chrome.com/docs/android/custom-tabs/ and https://developers.google.com/youtube/iframe_api_reference.

## Finding a tutorial in 4.2

Open a CFOP phase and expand **Understand Cross**, **Understand F2L**, **Understand OLL** or **Understand PLL**. Each dropdown includes its explanation and video entries, plus General tips. Tapping a video opens that selected video in the existing in-app player. The player omits the already visible lesson copy; video bookmarks keep their original per-video identity. The overview info icon replays the introductory slides.
