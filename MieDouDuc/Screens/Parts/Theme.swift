import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension Color {
    static let cream = Color(red: 1.00, green: 0.995, blue: 0.955)
    static let parchment = Color(red: 1.00, green: 0.94, blue: 0.84)
    static let gold = Color(red: 0.89, green: 0.73, blue: 0.47)
    static let line = Color(red: 0.69, green: 0.48, blue: 0.16)    // darker gold, for what must be seen: empty circles and the edges of text boxes
    static let ring = Color(red: 0.78, green: 0.23, blue: 0.20)     // the red of the title and button
    static let deepRed = Color(red: 0.56, green: 0.13, blue: 0.11)  // the button while listening
    static let ink = Color(red: 0.26, green: 0.13, blue: 0.08)
    static let jade = Color(red: 0.02, green: 0.42, blue: 0.36)
    init(hex: UInt32) {
        self.init(red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255)
    }
}

/// The soft colors of one home button.
struct TileColors {
    let top: Color, bottom: Color, edge: Color, name: Color, value: Color, detail: Color, shadow: Color
    var clouds = false

    static let bus = TileColors(top: Color(hex: 0xF6FAFD), bottom: Color(hex: 0xD3E3F1), edge: Color(hex: 0xA9C4DC), name: Color(hex: 0x24527E),
                                value: Color(hex: 0x173A5C), detail: Color(hex: 0x3D5A75), shadow: Color(hex: 0x24527E))
    static let weather = TileColors(top: Color(hex: 0xFFFAEC), bottom: Color(hex: 0xFBE0A9), edge: Color(hex: 0xE3BA78), name: Color(hex: 0x7A4A00),
                                    value: Color(hex: 0x543300), detail: Color(hex: 0x6F5226), shadow: Color(hex: 0xA8731F), clouds: true)
    static let list = TileColors(top: Color(hex: 0xF4FBF8), bottom: Color(hex: 0xC9E5DA), edge: Color(hex: 0x9CCABB), name: Color(hex: 0x075C4E),
                                 value: Color(hex: 0x06453B), detail: Color(hex: 0x2B5F53), shadow: Color(hex: 0x056B5C))
}

/// Every size on her screens goes through here, so one setting makes all the words bigger or smaller.
struct TextSettingKey: EnvironmentKey { static let defaultValue = 0 }

extension EnvironmentValues {
    var textSetting: Int {
        get { self[TextSettingKey.self] }
        set { self[TextSettingKey.self] = newValue }
    }
    /// After sunset. Set once, on the home screen.
    var evening: Bool {
        get { self[EveningKey.self] }
        set { self[EveningKey.self] = newValue }
    }
}

struct EveningKey: EnvironmentKey { static let defaultValue = false }

/// The thin line around every card: gold by day, pale purple after sunset.
struct EdgeStyle: ShapeStyle {
    func resolve(in environment: EnvironmentValues) -> Color { environment.evening ? Color(hex: 0xB7A8E0) : Color.gold }
}

/// The design values in one place. New screens use these instead of fresh numbers.
enum D {
    enum Radius { static let chip: CGFloat = 14, button: CGFloat = 20, card: CGFloat = 24 }
    enum Tap { static let min: CGFloat = 44, secondary: CGFloat = 52, answer: CGFloat = 56, emergency: CGFloat = 72, talk: CGFloat = 88 }
    /// Spacing (see STYLE.md). Every gap is one of these; nothing is padded twice.
    enum Space { static let side: CGFloat = 16, card: CGFloat = 12, cards: CGFloat = 8, buttons: CGFloat = 8, tight: CGFloat = 4 }
    static let alert = Color(hex: 0xFFE7A3)          // the yellow of the undo bar and the flashlight bar
    static let quietInk = Color.ink.opacity(0.8)     // never fainter than this: 7.7 to 1 on white
}

/// The colour pairs for the little round icons: a dark mark on a pale disc.
enum Family {
    case red, blue, green, yellow
    var mark: Color { switch self { case .red: Color(hex: 0xB5342B); case .blue: Color(hex: 0x24527E); case .green: Color(hex: 0x2F6B4F); case .yellow: Color(hex: 0x7A4A00) } }
    var disc: Color { switch self { case .red: Color(hex: 0xF9D5CB); case .blue: Color(hex: 0xD3E3F1); case .green: Color(hex: 0xD5E9DD); case .yellow: Color(hex: 0xFBE0A9) } }
}

extension View {
    /// White card, 24 round, with the thin gold (or night purple) line.
    func card() -> some View {
        background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.card))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.card).strokeBorder(.edge, lineWidth: 1))
    }
}

extension ShapeStyle where Self == EdgeStyle {
    static var edge: EdgeStyle { EdgeStyle() }
}

struct Sized: ViewModifier {
    let size: CGFloat
    let weight: Font.Weight
    @Environment(\.textSetting) private var setting
    func body(content: Content) -> some View { content.font(.system(size: TextSizes.points(size, setting), weight: weight)) }
}

extension View {
    func sized(_ size: CGFloat, _ weight: Font.Weight = .regular) -> some View { modifier(Sized(size: size, weight: weight)) }
}
