import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

// MARK: - Design tokens: every value lives in this file. tests/tokens.js checks them against design/tokens.json (the style guide).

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
    static let divider = Color(hex: 0xE9F4EE)        // list dividers
    static let paleJade = Color(hex: 0xE9F4EE)       // every button that is not the main one: no outline, no shadow
    static let offFill = Color(hex: 0xECECEA)        // a pale button that can't be used yet
    static let offWords = Color(hex: 0x6B625C)       // the words on it

    // MARK: - Cinnabar / Alert Family (a fixed list of uses only; see STYLE.md)
    static let ring = Color(hex: 0xC73B33)
    static let deepRed = Color(hex: 0x8F211C)        // talk button while listening; Wi-Fi and answer titles; title after sunset
    static let softRed = Color(hex: 0xF9D5CB)

    // MARK: - Single-use colours
    static let alert = Color(hex: 0xFFE7A3)          // the flashlight bar only
    static let warnYellow = Color(hex: 0xFFC21A)     // the warning triangle on a food label
    static let weatherCardFill = Color(hex: 0xFFFFFF).opacity(0.65)   // the weather answer card only: the sky shows through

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
    static let discMaxSize: CGFloat = 40         // the circle stops growing here at large text sizes
    static let minRowHeight: CGFloat = 48
    static let chipHeight: CGFloat = 42          // choice chips: the one exception to the 44 pt press area
    static let minTapTarget: CGFloat = 44
    static let buttonHeight: CGFloat = 44        // every button, answers included
    static let emergencyHeight: CGFloat = 72     // 911 / emergency
    static let keyboardButton: CGFloat = 44      // round keyboard button beside the talk button
    /// Smallest text anywhere (second lines, example lines, captions).
    static let smallText: CGFloat = 13
    static let talkButtonHeight: CGFloat = 80
    static let tabUnderline: CGFloat = 3         // under the chosen tab of every TabbedCard
    static let pageDot: CGFloat = 10             // PageDots: which of the swipeable pages is on screen
    static let swipeDistance: CGFloat = 50       // a sideways swipe this long turns the page

    // MARK: - Home screen
    static let tileHeight: CGFloat = 128         // the three home tiles
    static let tileValueFoot: CGFloat = 40       // from a tile's bottom up to the foot of its number
    static let homeTalkGap: CGFloat = 48         // home only: tiles to the talk button
    static let goatMinHeight: CGFloat = 190      // 都都 takes what room is left, between these two
    static let goatMaxHeight: CGFloat = 400

    // MARK: - Guide pointer (the glove)
    static let handHeight: CGFloat = 40
    static let handRing: CGFloat = 22
    static let handLine: CGFloat = 1.5

    // MARK: - Shadows
    static let cardShadow = Color(hex: 0x422114).opacity(0.13)
    static let bubbleShadow = Color(hex: 0xF2B85C).opacity(0.30)
    static let talkShadow = Color(hex: 0xA8281F).opacity(0.30)
    static let handShadow = Color(hex: 0x422114).opacity(0.30)
}

extension Color {
    static let cream = DouDouTheme.cream
    static let parchment = DouDouTheme.parchment
    static let gold = DouDouTheme.gold
    static let ring = DouDouTheme.ring     // the red of the title and button
    static let deepRed = DouDouTheme.deepRed   // the talk button while listening; Wi-Fi and answer screen titles; the title after sunset
    static let ink = DouDouTheme.ink
    static let warnYellow = DouDouTheme.warnYellow   // the warning triangle only
    static let jade = DouDouTheme.jade         // the one "do this / chosen" colour
    static let divider = DouDouTheme.divider   // between list rows
    static let celadon = DouDouTheme.celadon                           // a pale button or chip while pressed; icon discs; done pill
    static let paleJade = DouDouTheme.paleJade                         // buttons that are not the main one
    static let jadeInk = DouDouTheme.jadeInk                           // words on pale buttons and unchosen chips; the main button while pressed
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
    /// The guide's glove pointer (STYLE.md "Guide pointer").
    enum Hand {
        static let size = CGSize(width: DouDouTheme.handHeight * 57 / 79, height: DouDouTheme.handHeight)          // the drawing's 57 x 79
        static let ring = DouDouTheme.handRing, line = DouDouTheme.handLine
    }
    /// The home screen's fixed places (STYLE.md "Home").
    enum Home {
        static let tileHeight = DouDouTheme.tileHeight, tileValueFoot = DouDouTheme.tileValueFoot, talkGap = DouDouTheme.homeTalkGap
        static let goatMin = DouDouTheme.goatMinHeight, goatMax = DouDouTheme.goatMaxHeight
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
        static let screenTitle: CGFloat = 22 // semibold: the name at the top of a screen
        static let talk: CGFloat = 28       // semibold: big words (answers, translations, the alarm and timer digits)
        static let talkButton: CGFloat = 24 // bold: the talk button's words
        static let body: CGFloat = 17       // semibold for button labels and row titles; regular for DouDou's and her words
        static let note: CGFloat = 17       // semibold: dates, warnings
        static let tab: CGFloat = 15        // tab names and chip words: semibold when chosen, else regular
        static let heading: CGFloat = 17    // semibold: headings above a card
        static let pill: CGFloat = 12       // semibold: status pills
        static let small = DouDouTheme.smallText   // 13 regular: second lines, tile details, example and English lines, captions
    }
    /// The one box shadow, for white boxes that hold things (colour: DouDouTheme.cardShadow). Buttons are flat.
    enum Shadow { static let cardRadius: CGFloat = 2.5, cardY: CGFloat = 1 }
    /// The dots under something she can swipe (PageDots).
    enum Dot { static let size = DouDouTheme.pageDot, off = Color.gold.opacity(0.5) }
    /// A page swipe: the finger moves this far before it is watched, then this far sideways, and much more sideways than up or down.
    enum Swipe { static let start: CGFloat = 24, distance = DouDouTheme.swipeDistance, sideways: CGFloat = 1.5 }
    static let alert = DouDouTheme.alert             // the flashlight bar only
    static let quietInk = DouDouTheme.quietInk
    static let disabled = 0.4                        // opacity of a main button that can't be used
}

extension View {
    /// White card, 8 pt corners, with the soft shadow and no outline.
    func card(fill: Color = .white) -> some View {
        background { CardBackground(fill: fill) }
    }
}

/// A white box whose soft shadow belongs to the box alone. A `.shadow` on the whole card would also shadow
/// every word, pill and chip inside it, so the shadow always goes on this background shape instead.
struct CardBackground: View {
    var fill = Color.white
    var body: some View {
        RoundedRectangle(cornerRadius: D.Radius.box)
            .fill(fill)
            .shadow(color: DouDouTheme.cardShadow, radius: D.Shadow.cardRadius, x: 0, y: D.Shadow.cardY)
    }
}

/// The fill of a text field: white by day, pale lavender after sunset.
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
