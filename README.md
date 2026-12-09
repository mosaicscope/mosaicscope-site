# TV Web Page

A tiny Android TV app that opens one web page fullscreen every time you launch it.

## Using it
1. First launch shows an address screen. Type a URL (e.g. `youtube.com/tv`) and choose **Save and open**.
2. From then on the app opens straight to that page.
3. To change the page: press **Menu** on the remote, or press **Back** while on the first page (nothing left to go back to). This brings the address screen back.
4. Back inside the page goes to the previous page; Back during fullscreen video exits the video.

## Build and install (same as the launcher)
1. Open this folder in Android Studio and let Gradle sync.
2. Enable Developer options and ADB debugging on the TV, then `adb connect <TV-IP>:5555`.
3. Press Run and choose the TV. (Or Build > Build APK(s) and `adb install app/build/outputs/apk/debug/app-debug.apk`.)

It appears in the TV's app row as "TV Web Page".

## Notes
- Uses the TV's built-in Android System WebView; some sites that need a mouse may be awkward with a D-pad.
- Plain `http://` addresses (e.g. a Home Assistant box on your LAN) work.
