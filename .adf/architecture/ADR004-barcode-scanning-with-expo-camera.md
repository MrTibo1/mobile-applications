# ADR004: Scan barcodes with expo-camera on Android and web

Status: Proposed. Work item: `stock-management`. Adds one dependency.

## Context
Scanning must work in the Android app and on the website (DEC-005), with typing as a fallback (NFR-ACC-001).

## Decision
Use `expo-camera` `~58.0.12`, the version Expo SDK 58 lists for itself. One `CameraView` component covers both platforms.

Checked in the published 58.0.12 source: the web version supports `ean13`, `ean8`, `upc_a` and `upc_e`. It uses the browser's own `BarcodeDetector` where present and otherwise loads the `barcode-detector` package.

## Alternatives
- **A web-only scanner library plus a native one:** two code paths for the same feature.
- **`react-native-vision-camera`:** more control than needed, and no web support to rely on.

## Consequences
- It contains native code. An existing APK cannot scan; the Android project must be regenerated and rebuilt.
- Only the four product barcode types are enabled, so QR codes are ignored.
- The same product can be reported as 12-digit UPC-A or as 13-digit EAN with a leading zero. The app stores 12-digit codes with a leading zero, so both match one item.
- Browsers without their own detector may fetch the decoder file from a public CDN *(to confirm during development)*. No barcode or image is sent, so BR-STOCK-007 holds, but scanning there needs a connection.
- Microphone access is switched off in the plugin configuration, because scanning never records.
