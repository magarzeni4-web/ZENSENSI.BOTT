# iOS native diagnostics extension notes

The shared React interface can be built for iOS with Capacitor, but iOS requires Xcode on macOS (local or cloud). iOS intentionally restricts system-wide RAM/process inspection and does not expose all Android-style hardware diagnostics.

Use only public APIs and show unavailable fields honestly. Do not promise system RAM cleanup, background-process termination, arbitrary refresh-rate changes, or game-process modification. App Store distribution requires signing and provisioning through an Apple developer account.