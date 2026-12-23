# Android native diagnostics extension notes

The current app uses `@capacitor/device` for manufacturer/model/platform/OS details where exposed. Additional Android-only diagnostics can be implemented in a Capacitor plugin written in Kotlin.

Potentially available with public Android APIs:
- Memory: `ActivityManager.MemoryInfo` (app-visible system memory information).
- Storage: `StatFs` for app-accessible storage volume statistics.
- Battery: `BatteryManager` or sticky battery status intent.
- Thermal: `PowerManager.currentThermalStatus` on supported Android versions.
- Display refresh modes: `Display.mode` / supported modes, subject to API version.

Use read-only diagnostics, explain each field, handle permission/API differences, and never attempt to alter game process memory or bypass Android security.`