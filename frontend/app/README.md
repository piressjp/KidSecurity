# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in:

- [development build](https://docs.expo.dev/develop/development-builds/introduction/) (custom native client)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go) (limited sandbox)

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Building APKs (Android)

We use EAS Build. Profiles are defined in `eas.json`:

- `development`: Development client APK (used with `expo start --dev-client` for live reload)
- `preview`: Standalone APK for testing/share (no Metro needed)
- `production`: Release AAB (Play Store submission)

### 1. Configure EAS
```powershell
npm i -g eas-cli
npx expo login
npx eas build:configure
```

### 2. Build preview APK
```powershell
npx eas build -p android --profile preview
```
Download the APK from the build page and install on device:
```powershell
adb install -r C:\caminho\app-preview.apk
```

### 3. Development client build
```powershell
npx eas build -p android --profile development
npx expo start --dev-client
```
Scan the QR with the "Development Build" app (not Expo Go).

### 4. Overriding API base URL
Set `EXPO_PUBLIC_API_URL` before starting or building:
```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.0.160:5165/api"
npx expo start --dev-client
```
or in one line for build:
```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.0.160:5165/api"; npx eas build -p android --profile preview
```

### 5. SOS / Push test checklist
1. Use a Development Build (push doesn't register in Expo Go).
2. Confirm `projectId` exists in `app.json` (added by `eas build:configure`).
3. Ensure backend `API_BASE_URL` matches the device-accessible IP.
4. Child account presses SOS button; responsible receives push (Type `sos`).

### 6. Common issues
- Push not received: check if using Expo Go; verify permissions; ensure IP reachable.
- API  network errors on APK: adjust firewall or use real LAN IP (no localhost).

## Join the community

Resources:
- [Expo GitHub](https://github.com/expo/expo)
- [Discord](https://chat.expo.dev)
