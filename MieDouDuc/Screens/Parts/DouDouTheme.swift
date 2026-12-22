import SwiftUI

enum DouDouTextScale: CGFloat, CaseIterable, Identifiable {
    case standard = 1.0
    case large = 1.1
    case extraLarge = 1.25

    var id: CGFloat { rawValue }

    var label: String {
        switch self {
        case .standard: return "Standard (1.0×)"
        case .large: return "Large (1.1×)"
        case .extraLarge: return "XL (1.25×)"
        }
    }
}

private struct DouDouTextScaleKey: EnvironmentKey {
    static let defaultValue: CGFloat = DouDouTextScale.standard.rawValue
}

extension EnvironmentValues {
    var douDouScale: CGFloat {
        get { self[DouDouTextScaleKey.self] }
        set { self[DouDouTextScaleKey.self] = newValue }
    }
}

enum DouDouTheme {
    // MARK: - Core Palette
    static let ink = Color(hex: 0x422114)
    static let quietInk = Color(hex: 0x422114).opacity(0.75)
    static let cream = Color(hex: 0xFFFEF4)
    static let parchment = Color(hex: 0xFFF0D6)

    // MARK: - Warm Accents
    static let gold = Color(hex: 0xE3BA78)

    // MARK: - Jade Family
    static let jade = Color(hex: 0x056B5C)
    static let jadeInk = Color(hex: 0x05524A)
    static let celadon = Color(hex: 0xD5E9DD)
    static let divider = Color(hex: 0xE9F4EE)        // list dividers only

    // MARK: - Cinnabar / Alert Family (a fixed list of uses only; see STYLE.md)
    static let ring = Color(hex: 0xC73B33)
    static let deepRed = Color(hex: 0x8F211C)        // talk button while listening; Wi-Fi and answer titles; title after sunset
    static let softRed = Color(hex: 0xF9D5CB)

    // MARK: - Single-use colours
    static let pointer = Color(hex: 0x1FB854)        // the guide's green triangle pointer
    static let alert = Color(hex: 0xFFE7A3)          // the flashlight bar only

    // MARK: - Glanceable Tile Palettes
    static let busTop = Color(hex: 0xF6FAFD)
    static let busBottom = Color(hex: 0xD3E3F1)
    static let busBorder = Color(hex: 0xA9C4DC)
    static let busInk = Color(hex: 0x24527E)

    static let weatherTop = Color(hex: 0xFFFAEC)
    static let weatherBottom = Color(hex: 0xFBE0A9)
    static let weatherBorder = Color(hex: 0xE3BA78)
    static let weatherInk = Color(hex: 0x7A4A00)

    static let todoTop = Color(hex: 0xF4FBF8)
    static let todoBottom = Color(hex: 0xC9E5DA)
    static let todoBorder = Color(hex: 0x9CCABB)
    static let todoInk = Color(hex: 0x075C4E)

    // MARK: - Radii, Spacing & Tap Targets
    static let cornerRadius: CGFloat = 8
    static let tileCornerRadius: CGFloat = 18    // home tiles and speech bubbles
    static let rowHorizontalPadding: CGFloat = 12
    static let rowVerticalPadding: CGFloat = 12      // inset: 12 above and below the words in a list row
    static let rowSpacing: CGFloat = 10
    static let discBaseSize: CGFloat = 32
    static let minRowHeight: CGFloat = 48
    static let chipHeight: CGFloat = 42          // choice chips: the one exception to the 44 pt press area
    static let minTapTarget: CGFloat = 44
    static let buttonHeight: CGFloat = 44        // every button, answers included
    static let emergencyHeight: CGFloat = 72     // 911 / emergency
    static let keyboardButton: CGFloat = 44      // round keyboard button beside the talk button
    /// Smallest text anywhere (second lines, example lines, captions).
    static let smallText: CGFloat = 13
    static let talkButtonHeight: CGFloat = 80

    // MARK: - Shadows
    static let cardShadow = Color(hex: 0x422114).opacity(0.13)
    static let buttonShadow = Color(hex: 0x05524A).opacity(0.30)      // under solid jade buttons only
    static let bubbleShadow = Color(hex: 0xF2B85C).opacity(0.30)
    static let talkShadow = Color(hex: 0xA8281F).opacity(0.30)
}

/// Turns the user's in-app text size and iOS's own text-size setting into one number every v9 component multiplies by.
enum DouDouScaleResolver {
    static let minimum: CGFloat = 0.9
    static let maximum: CGFloat = 1.55

    static func effectiveScale(userScale: CGFloat, sizeCategory: ContentSizeCategory) -> CGFloat {
        min(maximum, max(minimum, userScale * factor(for: sizeCategory)))
    }

    /// iOS "Larger Text" steps, relative to the default (Large = 1.0).
    static func factor(for category: ContentSizeCategory) -> CGFloat {
        switch category {
        case .extraSmall: return 0.88
        case .small: return 0.94
        case .medium: return 0.97
        case .large: return 1.0
        case .extraLarge: return 1.06
        case .extraExtraLarge: return 1.12
        case .extraExtraExtraLarge: return 1.18
        case .accessibilityMedium: return 1.3
        case .accessibilityLarge: return 1.4
        case .accessibilityExtraLarge: return 1.5
        case .accessibilityExtraExtraLarge: return 1.6
        case .accessibilityExtraExtraExtraLarge: return 1.7
        @unknown default: return 1.0
        }
    }
}
