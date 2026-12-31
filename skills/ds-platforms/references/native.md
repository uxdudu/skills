# Native and hybrid design systems

Use the product's platform conventions and supported OS/framework versions to translate shared design intent. A design system can share semantics across iOS, Android and web without requiring identical values, components, gesture conventions or pixels.

## Select the platform contract

| Shared intent | iOS / iPadOS | Android | Cross-platform |
| --- | --- | --- | --- |
| Spacing and dimensions | Logical points through SwiftUI/UIKit | Density-independent pixels (dp) | React Native unitless density-independent dimensions; Flutter logical pixels; webview CSS px |
| Text roles | Dynamic Type styles and scalable fonts | sp text sizes and theme typography | Framework text scaling and system accessibility preferences; do not force a fixed pixel value |
| Surface and foreground roles | Semantic system colors/asset catalog or mapped app theme | Material color roles or custom app theme | Resolve into appropriate native or framework theme roles |
| Navigation and gestures | Standard navigation, presentation and back patterns | Android back, system gesture areas and adaptive navigation | Use platform-aware primitives and explicitly design exceptions |
| Platform accessibility | VoiceOver, Dynamic Type, Reduce Motion, Switch Control | TalkBack, font/display scaling, Switch Access, system motion settings | Semantics/accessibility tree and device behavior need separate validation on both OSes |

The shared token source can describe something like a default text role, a control padding role, or a selection state. A platform mapping resolves the actual native theme or token values. Do not multiply design dimensions by physical pixel density for ordinary layout; the runtime performs density conversion. A 16 CSS px text value is not automatically equivalent to a particular iOS Dynamic Type style or Android 16 sp at every user's scaling preference.

Identify which implementations and dependencies are in use (SwiftUI/UIKit; Compose/Views; React Native; Flutter; or a browser-based hybrid runtime), min/target OS versions, framework versions, device classes, accessibility settings, and supported appearance modes before selecting APIs. Check version-specific official documentation; do not accidentally require a newer OS than the product supports.

## iOS and iPadOS

Follow Apple's [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/), especially [layout](https://developer.apple.com/design/human-interface-guidelines/layout), [typography](https://developer.apple.com/design/human-interface-guidelines/typography), and [accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility).

- Prefer built-in SwiftUI or UIKit control semantics and platform presentation patterns when they serve the product's intent. Map custom visual styling onto existing behavior; avoid replacing a native control with an appearance-only implementation.
- Use Dynamic Type text styles, system scalable fonts or supported custom-font scaling. For example, SwiftUI text styles and custom fonts relative to a text style, and UIKit preferred fonts or UIFontMetrics together with automatic content-size adjustment. Check sizes from normal categories through large accessibility categories; let content wrap and controls expand or rearrange. Do not hide text or cap scaling simply to preserve a fixed frame. See [DynamicTypeSize](https://developer.apple.com/documentation/swiftui/dynamictypesize) and [Scaling fonts automatically](https://developer.apple.com/documentation/uikit/scaling-fonts-automatically).
- Respect safe-area and layout guides, keyboard appearance, system bars, display cutouts, home indicator, split-view/multitasking and resizable windows. SwiftUI safe-area-aware layouts or UIKit constraints using layout guides are preferable to hardcoded offsets for one phone. For decorative backgrounds extending beyond a safe area, keep meaningful content and controls unobscured.
- Keep tap areas comfortably usable; Apple commonly recommends a 44 × 44 point target for iOS/iPadOS. This is guidance for interactive area, not a universal icon size or a claim that every smaller element automatically violates a particular standard. Provide enough separation and alternate routes to gesture-only actions. Check hardware keyboard, focus, pointer and context-menu behavior for iPad targets.
- Prefer adaptive color/style resolution for light, dark and high-contrast settings using system semantic colors or appropriately configured asset catalog/trait-aware values. Resolve custom foreground/background pairs together; consider wide-gamut sources and explicit appearance overrides. Use suitable vector assets or density variants and named assets, not raw browser path/format assumptions.
- Preserve VoiceOver labels, traits, values, actions and meaningful traversal; prefer platform accessibility semantics over reconstructing interaction manually. Test focus changes, modal presentation, state feedback, larger text, reduced motion, contrast and alternative ways to act. Use [Apple accessibility documentation](https://developer.apple.com/accessibility/) and the actual device's assistive features.

## Android

Use [Android design guidance](https://developer.android.com/design/ui/mobile) and [Material Design 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3) when Material is the project's chosen foundation. Compose and Views may coexist; Material 2, Material 3 and custom themes have different contracts. A custom design system is also supported; see [Custom design systems in Compose](https://developer.android.com/develop/ui/compose/designsystems/custom).

- Map dimensions to dp and text roles to sp, allowing user font and display scaling. Avoid converting sp using a fixed linear multiplier: scaling can be non-linear on modern Android. Let layout respond to the chosen text scale and actual measured content. Test long labels, multi-line controls and high font scales, not just default screenshots.
- For Compose, use the installed theme's color schemes, typography, shapes and component defaults, or documented extensions. For Views, use the established themes, styles and resources, including appropriate night and density qualifiers. Keep custom resources consistent with the native component behavior. See [Android app resources](https://developer.android.com/guide/topics/resources/providing-resources).
- Determine runtime navigation and edge-to-edge behavior from the targetSdk and OS. For example, Android 15 edge-to-edge enforcement affects apps targeting API 35; newer targets can have further changes. Use supported window-insets APIs, Compose Scaffold/inset handling or Views' appropriate inset APIs. Handle status/navigation bars, display cutouts, gesture-sensitive areas, IME and transient changes. Do not apply the same inset twice. See [Compose window insets](https://developer.android.com/develop/ui/compose/system/insets) and [edge-to-edge for Views](https://developer.android.com/develop/ui/views/layout/edge-to-edge).
- Account for changing window sizes (including tablets, foldables and multi-window), system Back behavior, touch/keyboard/mouse inputs, and gesture alternatives. Respect platform navigation and focus conventions; don't hardcode screen size at launch.
- Use semantic color-role pairs and light/dark schemes; if adopting Material dynamic color, Android 12+ support requires a deliberate fallback for other devices. Confirm whether custom branding or accessibility requirements limit dynamic colors. Use appropriate native vector drawable formats or density-aware raster assets; don't assume arbitrary SVGs can be used unchanged as Android drawables.
- Android recommends interactive targets of at least 48 × 48 dp for touch. The tap area can be larger than the visible icon. Test TalkBack semantics/labels/state/action announcements and traversal, Switch Access, keyboard focus, scaling, contrast, reduced animation and alternate ways to complete gestures. See [Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps) or its [Views equivalent](https://developer.android.com/guide/topics/ui/accessibility/views/apps-views).

## Hybrid and cross-platform apps

Different runtimes need different distribution and testing strategies.

| Runtime | Integration |
| --- | --- |
| React Native | React components render through native/framework primitives, not an HTML/CSS DOM by default. Generate typed theme roles and compatible style values. Use density-independent layout units and the runtime's font scaling, appearance, window dimensions, safe-area and keyboard integrations appropriate to the installed version. Platform-specific controls or adapters may be necessary. |
| Flutter | Widgets use Flutter's rendering and semantics with platform integrations. Generate theme data and design roles (e.g. ThemeData or theme extensions) rather than treating CSS variables as a native API. Use logical pixels, current text-scaling APIs, MediaQuery/SafeArea/LayoutBuilder and platform-adaptive widgets or custom behavior where needed. |
| Webview / Capacitor | HTML/CSS/JS renders inside a native shell. Web tokens and DOM semantics remain meaningful, but the shell owns or coordinates system bars, safe areas, keyboard, native permissions/navigation and bridge plugins. Browser preview alone does not verify the packaged app. |

For React Native, check [Height and Width](https://reactnative.dev/docs/height-and-width), [useWindowDimensions](https://reactnative.dev/docs/usewindowdimensions) and [Accessibility](https://reactnative.dev/docs/accessibility). Safe-area APIs and libraries can vary by version; use the project-supported solution and test on iOS and Android. Avoid disabling font scaling or forcing identical font dimensions across the platforms.

For Flutter, see [Adaptive and responsive design](https://docs.flutter.dev/ui/adaptive-responsive), [SafeArea and MediaQuery](https://docs.flutter.dev/ui/adaptive-responsive/safearea-mediaquery) and [Assets and images](https://docs.flutter.dev/ui/assets/assets-and-images). Use the text scaling API supported by the installed SDK rather than assuming a fixed textScaleFactor model, especially where non-linear scaling applies. Verify Semantics and platform behavior with assistive services.

For a webview, coordinate native window insets with the CSS viewport and inset variables supported by the installed version. Modern Capacitor has version-specific system-bars and inset handling; older Android WebView versions can have different behavior. Consult the matching [Capacitor documentation](https://capacitorjs.com/docs); for example, [System Bars v8](https://capacitorjs.com/docs/v8/apis/system-bars) documents current APIs and limitations for that version. Avoid assuming viewport units, browser keyboard resizing, safe-area variables and system navigation behave identically to a desktop browser. Test OS back/edge gestures, the virtual keyboard, device rotation, focus across native and web boundaries, and TalkBack/VoiceOver on the packaged app.

## Verify on target devices

Use the actual supported app, framework and installed OS builds. Separate token-generation tests, native/theme mapping checks, compilation, simulator/emulator checks and physical-device validation. Neither a Figma screen nor a web demo proves native behavior.

Include representative small and large phones, tablets/foldables or resizable app windows when supported; light/dark and relevant contrast settings; default and large text/display settings; long localized text and RTL; keyboard/IME; gestures, alternate controls and platform Back; screen readers and focus; reduced motion; assets at actual density; and overlay behavior near system bars and cutouts. Verify appearance changes at runtime and that generated semantic roles resolve to valid target values without stale bindings.

Return a per-platform mapping and compatibility record: source token role, native or framework binding, units/scaling behavior, mode resolution, supported API/OS versions, discrepancy or reason for intentional divergence, and verification evidence. Report unavailable physical-device or assistive-technology checks as unverified, not passed. Use the corresponding accessibility, typography, foundations and component specialist for additional implementation and measured review.
