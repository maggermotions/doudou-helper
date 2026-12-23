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
