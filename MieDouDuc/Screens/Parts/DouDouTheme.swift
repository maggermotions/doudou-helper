import SwiftUI

enum DouDouTextScale: CGFloat, CaseIterable, Identifiable {
    case standard = 1.0
    case large = 1.18
    case extraLarge = 1.35

    var id: CGFloat { rawValue }

    var label: String {
        switch self {
        case .standard: return "Standard (1.0×)"
        case .large: return "Large (1.18×)"
        case .extraLarge: return "XL (1.35×)"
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
    static let quietInk = Color(hex: 0x422114).opacity(0.74)
    static let cream = Color(hex: 0xFFFEF4)
    static let parchment = Color(hex: 0xFFF0D6)

    // MARK: - Warm Accents
    static let gold = Color(hex: 0xE3BA78)
    static let goldLine = Color(hex: 0xB07A29)

    // MARK: - Jade Family
    static let jade = Color(hex: 0x056B5C)
    static let jadeInk = Color(hex: 0x05524A)
    static let jadeEdge = Color(hex: 0x4A8B78)
    static let celadon = Color(hex: 0xD5E9DD)
    static let press = Color(hex: 0xE4F1EA)

    // MARK: - Cinnabar / Alert Family (3 Allowed Uses Only)
    static let ring = Color(hex: 0xC73B33)
    static let softRed = Color(hex: 0xF9D5CB)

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
    static let tileCornerRadius: CGFloat = 22
    static let rowHorizontalPadding: CGFloat = 12
    static let rowVerticalPadding: CGFloat = 7
    static let rowSpacing: CGFloat = 10
    static let discBaseSize: CGFloat = 32
    static let minRowHeight: CGFloat = 56
    static let chipHeight: CGFloat = 42          // choice chips (Maggie 2026-12-20)
    static let minTapTarget: CGFloat = 48
    /// Smallest text anywhere (Chinese example lines, helper lines, captions). Never 13 or 14.
    static let smallText: CGFloat = 15
    static let talkButtonHeight: CGFloat = 88

    // MARK: - Shadows
    static let cardShadow = Color(hex: 0x422114).opacity(0.13)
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
