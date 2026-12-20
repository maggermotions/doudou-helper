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
    static let jade = Color(red: 0.02, green: 0.42, blue: 0.36)         // the one "do this / chosen" colour
    static let jadeEdge = Color(hex: 0x4A8B78)                          // the thin outline of every button and tab
    static let celadon = Color(hex: 0xD5E9DD)                           // soft jade fill for add and secondary buttons
    static let jadeInk = Color(hex: 0x05524A)                           // text on celadon (7.2 to 1)
    init(hex: UInt32, alpha: Double = 1.0) {
        self.init(red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255, opacity: alpha)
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

/// The design values in one place (see STYLE.md). New screens use these names, never a fresh number.
enum D {
    /// One corner for every box. Chips are `chip`; the home tiles keep their own softer `tile`; the talk button is a capsule.
    enum Radius { static let box: CGFloat = 12, chip: CGFloat = 14, tile: CGFloat = 24 }
    /// Smallest sizes she can press. Nothing she taps is under `min`.
    enum Tap {
        static let min: CGFloat = 44, button: CGFloat = 56, row: CGFloat = 64, emergency: CGFloat = 72, talk: CGFloat = 88
    }
    /// Spacing on a 4 pt grid. Nothing is padded twice.
    enum Space {
        static let line: CGFloat = 2      // between lines of text in one label
        static let inline: CGFloat = 4    // inside one thing: icon to word
        static let gap: CGFloat = 8       // between siblings: cards, buttons, chips, rows
        static let inset: CGFloat = 12    // inside a card or bubble; between groups
        static let edge: CGFloat = 16     // screen side margin; side padding of bubbles and fields
        static let section: CGFloat = 24  // full-page screens only (setup, camera, opening)
    }
    /// Round icon discs and the little icons beside words.
    enum Icon { static let disc: CGFloat = 44, discSmall: CGFloat = 32, small: CGFloat = 15, regular: CGFloat = 22, large: CGFloat = 28 }
    static let alert = Color(hex: 0xFFE7A3)          // the yellow of the undo bar and the flashlight bar
    static let quietInk = Color.ink.opacity(0.8)     // never fainter than this: 7.7 to 1 on white
    static let disabled = 0.4                        // opacity of a button that can't be used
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
        background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(.edge, lineWidth: 1))
    }
}

/// The soft fill of a chip that is not chosen: warm parchment by day, pale lavender after sunset.
struct ChipStyle: ShapeStyle {
    func resolve(in environment: EnvironmentValues) -> Color { environment.evening ? Color(hex: 0xF3EEF8) : Color.parchment }
}

extension ShapeStyle where Self == ChipStyle {
    static var chip: ChipStyle { ChipStyle() }
}

extension ShapeStyle where Self == EdgeStyle {
    static var edge: EdgeStyle { EdgeStyle() }
}

struct Sized: ViewModifier {
    let size: CGFloat
    let weight: Font.Weight
    var design: Font.Design = .default
    @Environment(\.textSetting) private var setting
    func body(content: Content) -> some View { content.font(.system(size: TextSizes.points(size, setting), weight: weight, design: design)) }
}

extension View {
    func sized(_ size: CGFloat, _ weight: Font.Weight = .regular, design: Font.Design = .default) -> some View { modifier(Sized(size: size, weight: weight, design: design)) }
}
