import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension Color {
    static let cream = DouDouTheme.cream
    static let parchment = DouDouTheme.parchment
    static let gold = DouDouTheme.gold
    static let ring = DouDouTheme.ring     // the red of the title and button
    static let deepRed = DouDouTheme.deepRed   // the talk button while listening; Wi-Fi and answer screen titles; the title after sunset
    static let ink = DouDouTheme.ink
    static let jade = DouDouTheme.jade         // the one "do this / chosen" colour
    static let divider = DouDouTheme.divider   // between list rows
    static let celadon = DouDouTheme.celadon                           // soft jade fill for add and secondary buttons
    static let jadeInk = DouDouTheme.jadeInk                           // text on celadon (7.2 to 1)
    init(hex: UInt32, alpha: Double = 1.0) {
        self.init(red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255, opacity: alpha)
    }
}

/// The soft colors of one home button.
struct TileColors {
    let top: Color, bottom: Color, edge: Color, name: Color, value: Color, detail: Color, shadow: Color
    var clouds = false

    static let bus = TileColors(top: DouDouTheme.busTop, bottom: DouDouTheme.busBottom, edge: DouDouTheme.busBorder, name: DouDouTheme.busInk,
                                value: Color(hex: 0x173A5C), detail: Color(hex: 0x3D5A75), shadow: Color(hex: 0x24527E))
    static let weather = TileColors(top: DouDouTheme.weatherTop, bottom: DouDouTheme.weatherBottom, edge: DouDouTheme.weatherBorder, name: DouDouTheme.weatherInk,
                                    value: Color(hex: 0x543300), detail: Color(hex: 0x6F5226), shadow: Color(hex: 0xA8731F), clouds: true)
    static let list = TileColors(top: DouDouTheme.todoTop, bottom: DouDouTheme.todoBottom, edge: DouDouTheme.todoBorder, name: DouDouTheme.todoInk,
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
    /// 8 pt for every box (cards, buttons, chips, fields, alert bars); speech bubbles and home tiles 18; the talk button and pills are capsules.
    enum Radius { static let box = DouDouTheme.cornerRadius, chip = DouDouTheme.cornerRadius, tile = DouDouTheme.tileCornerRadius, bubble = DouDouTheme.tileCornerRadius }
    /// Smallest sizes she can press. Nothing she taps is under `min`.
    enum Tap {
        static let min = DouDouTheme.minTapTarget, button = DouDouTheme.buttonHeight, row = DouDouTheme.minRowHeight, chip = DouDouTheme.chipHeight
        static let keyboard = DouDouTheme.keyboardButton, emergency = DouDouTheme.emergencyHeight, talk = DouDouTheme.talkButtonHeight
    }
    /// Spacing on a 4 pt grid. Nothing is padded twice.
    enum Space {
        static let line: CGFloat = 2      // between lines of text in one label
        static let inline: CGFloat = 4    // inside one thing: icon to word
        static let gap: CGFloat = 10      // between siblings: cards, buttons, chips, rows
        static let inset: CGFloat = 12    // inside a card or bubble; between groups
        static let edge: CGFloat = 16     // screen side margin; side padding of bubbles and fields
        static let section: CGFloat = 24  // full-page screens only (setup, camera, opening)
    }
    /// Round icon discs and the little icons beside words.
    /// Icons beside words take the word's own `D.Text` step; icons on their own use these (all through `.sized`).
    enum Icon { static let disc = DouDouTheme.discBaseSize, small: CGFloat = 15, regular: CGFloat = 22, large: CGFloat = 28 }
    /// The text steps (STYLE.md "Text"). Use with `.sized(D.Text.body, .semibold)`; never a point size of your own.
    enum Text {
        static let title: CGFloat = 34      // heavy: 咩都得 and the big numbers
        static let talk: CGFloat = 28       // semibold: screen titles
        static let talkButton: CGFloat = 24 // semibold: the talk button's words
        static let body: CGFloat = 17       // semibold for button labels and row titles; regular for DouDou's and her words
        static let note: CGFloat = 17       // semibold: dates, warnings
        static let tab: CGFloat = 15        // tab names and chip words: semibold when chosen, else regular
        static let heading: CGFloat = 14    // medium: headings above a card (GroupSection)
        static let pill: CGFloat = 12       // semibold: status pills
        static let small = DouDouTheme.smallText   // 13 regular: second lines, tile details, example and English lines, captions
    }
    static let alert = DouDouTheme.alert             // the flashlight bar only
    static let pointer = DouDouTheme.pointer         // the guide's green triangle pointer
    static let quietInk = DouDouTheme.quietInk
    static let disabled = 0.4                        // opacity of a button that can't be used
}

extension View {
    /// White card, 8 pt corners, with the soft shadow and no outline.
    func card() -> some View {
        background { CardBackground() }
    }
}

/// A solid jade button's box, with its shadow on the box alone (never on the words). Chips and pick lists stay flat.
struct SolidBackground<S: Shape>: View {
    let shape: S
    var body: some View {
        shape.fill(Color.jade).shadow(color: DouDouTheme.buttonShadow, radius: 3, x: 0, y: 2)
    }
}

/// A white box whose soft shadow belongs to the box alone. A `.shadow` on the whole card would also shadow
/// every word, pill and chip inside it, so the shadow always goes on this background shape instead.
struct CardBackground: View {
    var body: some View {
        RoundedRectangle(cornerRadius: D.Radius.box)
            .fill(Color.white)
            .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)
    }
}

/// The fill of a chip that is not chosen: white by day, pale lavender after sunset.
struct ChipStyle: ShapeStyle {
    func resolve(in environment: EnvironmentValues) -> Color { environment.evening ? Color(hex: 0xF3EEF8) : Color.white }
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
    @Environment(\.sizeCategory) private var category
    /// Size at Standard x her step (1.0 / 1.1 / 1.25) x the iPhone's own text size, clamped 0.9 to 1.55: the same scale the v9 components use.
    func body(content: Content) -> some View {
        let step = DouDouTextScale.allCases[min(2, max(0, setting))].rawValue
        let scale = DouDouScaleResolver.effectiveScale(userScale: step, sizeCategory: category)
        return content.font(.system(size: (size * scale).rounded(), weight: weight, design: design))
    }
}

extension View {
    func sized(_ size: CGFloat, _ weight: Font.Weight = .regular, design: Font.Design = .default) -> some View { modifier(Sized(size: size, weight: weight, design: design)) }
}
