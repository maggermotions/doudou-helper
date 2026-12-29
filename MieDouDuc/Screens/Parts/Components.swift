import SwiftUI

// MARK: - Icon Source Abstraction (SF Symbol or Custom Asset)

enum DouDouGlyph: Hashable {
    case system(String)
    case asset(String)

    @ViewBuilder
    func image(size: CGFloat, weight: Font.Weight = .semibold) -> some View {
        switch self {
        case .system(let name):
            Image(systemName: name)
                .font(.system(size: size, weight: weight))
        case .asset(let name):
            Image(name)
                .renderingMode(.template)
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)
        }
    }
}

private struct EffectiveDouDouScaleModifier: ViewModifier {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let bodyBuilder: (CGFloat) -> AnyView

    func body(content: Content) -> some View {
        let scale = DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
        bodyBuilder(scale)
    }
}

// MARK: - 1. Top Navigation Row

struct NavTopBar<Trailing: View>: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    var showBack: Bool = true
    var backTitle: String = "Back"
    var onBack: (() -> Void)? = nil
    var backGlow = false          // the tour points at Back
    @ViewBuilder var trailing: () -> Trailing

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    init(
        showBack: Bool = true,
        backTitle: String = "Back",
        onBack: (() -> Void)? = nil,
        backGlow: Bool = false,
        @ViewBuilder trailing: @escaping () -> Trailing = { EmptyView() }
    ) {
        self.showBack = showBack
        self.backTitle = backTitle
        self.onBack = onBack
        self.backGlow = backGlow
        self.trailing = trailing
    }

    var body: some View {
        HStack {
            if showBack {
                Button(action: { onBack?() }) {
                    HStack(spacing: 4) {
                        Image(systemName: "chevron.left")
                            .font(.system(size: D.Text.body * scale, weight: .semibold))
                        Text(backTitle)
                            .font(.system(size: D.Text.body * scale, weight: .semibold))
                    }
                    .foregroundStyle(DouDouTheme.jade)
                    .frame(minHeight: DouDouTheme.minTapTarget * scale)
                    .padding(.horizontal, 2)
                    .contentShape(Rectangle())          // the whole 44 pt row presses, not just the letters
                }
                .buttonStyle(.plain)
                .modifier(TourGlow(on: backGlow))
            }
            Spacer()
            trailing()
        }
        .frame(minHeight: DouDouTheme.minTapTarget * scale)
    }
}

// MARK: - 2. Bubble text
// The bubble itself (gold line, glow, tail) is `SpeechBubble(tail:)` in Bubbles.swift. This is the v9 text inside it:
// a main line and an optional smaller line under it.

struct BubbleText: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let primaryText: String
    var secondaryText: String? = nil
    var alignment: TextAlignment = .leading

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        VStack(alignment: alignment == .center ? .center : .leading, spacing: 3) {
            Text(primaryText)
                .font(.system(size: D.Text.body * scale, weight: .regular))
                .foregroundStyle(DouDouTheme.ink)
                .multilineTextAlignment(alignment)

            if let secondaryText, !secondaryText.isEmpty {
                Text(secondaryText)
                    .font(.system(size: DouDouTheme.smallText * scale, weight: .regular))
                    .foregroundStyle(DouDouTheme.quietInk)
                    .multilineTextAlignment(alignment)
            }
        }
        .frame(maxWidth: .infinity, alignment: alignment == .center ? .center : .leading)
    }
}

// MARK: - 3. Glanceable Home Tile (with the hills and clouds of DouDou's world)

/// The three home colour sets: bus (blue), weather (gold, with clouds), to-dos (green).
enum GlanceableTileKind {
    case bus, weather, todo

    var colors: TileColors {
        switch self {
        case .bus: return .bus
        case .weather: return .weather
        case .todo: return .list
        }
    }
}

/// Soft porcelain button: icon and name on top, the number big, its unit small, a detail underneath, faint hills or clouds at the bottom.
struct GlanceableTile: View {
    let kind: GlanceableTileKind
    let icon: String
    let name: String
    let value: String
    let detail: String
    var wide = false                          // two lines for the detail
    var onTap: (() -> Void)? = nil

    /// One size whatever the text setting says (hers or the iPhone's), so the three numbers always line up (Maggie, 2026-12-23).
    private var scale: CGFloat { 1 }

    var body: some View {
        let colors = kind.colors
        let number = String(value.prefix { $0.isNumber || $0 == "-" })
        let unit = String(value.dropFirst(number.count)).trimmingCharacters(in: .whitespaces)
        Button(action: { onTap?() }) {
            HStack(spacing: D.Space.inline * 2) {
                glyph(colors)
                    .frame(width: 31 * scale, height: 31 * scale)
                    .background(Color.white, in: Circle())          // flat: no shadow on the icon
                Text(name)
                    .font(.system(size: D.Text.body * scale, weight: .semibold))
                    .lineLimit(1).minimumScaleFactor(0.7)
                    .foregroundStyle(colors.name)
            }
            .padding(.horizontal, D.Space.inline * 2)
            .padding(.top, D.Space.edge)
            .frame(maxWidth: .infinity, minHeight: D.Home.tileHeight, maxHeight: D.Home.tileHeight, alignment: .top)
            // The number (or the words in its place) stands on one line in all three tiles.
            .overlay(alignment: .bottom) {
                Group {
                    if number.isEmpty {
                        Text(value).font(.system(size: D.Text.body * scale, weight: .semibold))
                    } else {
                        HStack(alignment: .firstTextBaseline, spacing: D.Space.inline) {
                            Text(number).font(.system(size: D.Text.title * scale, weight: .heavy))
                            Text(unit).font(.system(size: D.Text.body * scale, weight: .semibold))
                        }
                    }
                }
                .lineLimit(1)
                .minimumScaleFactor(0.55)
                .padding(.horizontal, D.Space.inline * 2)
                .alignmentGuide(.bottom) { $0[.firstTextBaseline] + D.Home.tileValueFoot }
            }
            // The place or the English line hangs under it, and never moves it.
            .overlay(alignment: .bottom) {
                Text(detail)
                    .font(.system(size: D.Text.small * scale, weight: .regular))
                    .multilineTextAlignment(.center).lineLimit(wide ? 2 : 1).minimumScaleFactor(0.7)
                    .foregroundStyle(colors.detail)
                    .padding(.horizontal, D.Space.inline * 2)
                    .alignmentGuide(.bottom) { $0[.top] + D.Home.tileValueFoot - D.Space.inline }
            }
            .foregroundStyle(colors.value)
            .background { porcelain(colors) }
            .contentShape(RoundedRectangle(cornerRadius: DouDouTheme.tileCornerRadius))
        }
        .buttonStyle(.plain)
    }

    private func porcelain(_ colors: TileColors) -> some View {
        let shape = RoundedRectangle(cornerRadius: DouDouTheme.tileCornerRadius)
        return shape
            .fill(LinearGradient(colors: [colors.top, colors.bottom], startPoint: .top, endPoint: .bottom))
            .overlay(alignment: .bottom) { scenery(colors).frame(height: 46) }
            .clipShape(shape)
            .overlay(RoundedRectangle(cornerRadius: DouDouTheme.tileCornerRadius - 2).stroke(Color.white.opacity(0.8), lineWidth: 2).padding(2))
            .overlay(shape.strokeBorder(colors.edge, lineWidth: 1))
            .background(shape.fill(colors.bottom).shadow(color: colors.shadow.opacity(0.22), radius: 6, y: 5))  // one-off: home tile depth
    }

    @ViewBuilder private func scenery(_ colors: TileColors) -> some View {
        if colors.clouds {
            SoftClouds().fill(Color.white.opacity(0.7))
        } else {
            ZStack {
                Hills(heights: [0.45, 0.95, 0.60, 0.80, 0.55]).fill(colors.edge.opacity(0.32))
                Hills(heights: [0.20, 0.50, 0.35, 0.22, 0.45]).fill(colors.edge.opacity(0.38))
            }
        }
    }

    /// The weather has two colors: a blue cloud with a golden sun, or blue rain.
    @ViewBuilder private func glyph(_ colors: TileColors) -> some View {
        let blue = Color(hex: 0x6C92B0), gold = Color(hex: 0xE39A14), rain = Color(hex: 0x2B6CB0)
        if icon.hasPrefix("cloud") {
            Image(systemName: icon).symbolRenderingMode(.palette).foregroundStyle(blue, icon.contains("sun") ? gold : rain).font(.system(size: D.Text.body * scale))
        } else {
            Image(systemName: icon).foregroundStyle(icon.hasPrefix("sun") ? gold : colors.name).font(.system(size: D.Text.body * scale))
        }
    }
}

// MARK: - 4. Group Section & Card Container

struct GroupSection<Content: View>: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let title: String
    @ViewBuilder var content: () -> Content

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.system(size: D.Text.heading * scale, weight: .semibold))
                .foregroundStyle(DouDouTheme.ink)
                .padding(.leading, D.Space.inline)

            content()
        }
    }
}

struct ListCard<Content: View>: View {
    @ViewBuilder var content: () -> Content

    var body: some View {
        VStack(spacing: 0) {
            content()
        }
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius))          // a pressed row follows the card's corners
        .background { CardBackground() }          // the shadow is on the box only, never on the words inside
    }
}

// MARK: - 5. Icon Disc

/// Something on a food label to watch out for: a yellow caution triangle with a dark "!".
struct WarningMark: View {
    var body: some View {
        Image(systemName: "exclamationmark.triangle.fill")
            .symbolRenderingMode(.palette)
            .foregroundStyle(Color.ink, Color.warnYellow)          // the "!" first, then the triangle
            .sized(D.Icon.large)
    }
}

struct IconDisc: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let glyph: DouDouGlyph

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    /// Grows with the words, up to the cap.
    static func size(_ scale: CGFloat) -> CGFloat { min(DouDouTheme.discBaseSize * scale, DouDouTheme.discMaxSize) }

    var body: some View {
        let discSize = Self.size(scale)
        ZStack {
            Circle()
                .fill(DouDouTheme.celadon)          // one disc for everything: celadon with a jade mark
            glyph.image(size: D.Text.body * discSize / DouDouTheme.discBaseSize, weight: .semibold)          // the mark stops with its circle
                .foregroundStyle(DouDouTheme.jade)
        }
        .frame(width: discSize, height: discSize)
    }
}

// MARK: - 6. List Row with Exact Aligned Inset Dividers

struct ListRow<Trailing: View>: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let glyph: DouDouGlyph?
    let title: String
    var subtitle: String? = nil
    var subtitleFontSize: CGFloat = DouDouTheme.smallText
    var subtitleColor: Color = DouDouTheme.quietInk
    var titleColor: Color = DouDouTheme.ink
    var titleFontSize: CGFloat = D.Text.body
    var titleWeight: Font.Weight = .semibold
    var showChevron: Bool = false
    var showDivider: Bool = true
    var onTap: (() -> Void)? = nil
    var spokenLabel: String? = nil          // what VoiceOver reads; the title and subtitle if left out
    var checked: Bool? = nil                // a tick circle in place of the disc (a list to tick off)
    var struck: Bool = false                // crossed out and faded: not needed any more
    var titleLines: Int? = nil              // nil: as many lines as the words need
    var onRemove: (() -> Void)? = nil       // a bare ✕ on the right, its own press
    var removeLabel: String = ""
    @ViewBuilder var trailing: () -> Trailing

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    init(
        glyph: DouDouGlyph? = nil,
        title: String,
        subtitle: String? = nil,
        subtitleFontSize: CGFloat = DouDouTheme.smallText,
        subtitleColor: Color = DouDouTheme.quietInk,
        titleColor: Color = DouDouTheme.ink,
        titleFontSize: CGFloat = D.Text.body,
        titleWeight: Font.Weight = .semibold,
        showChevron: Bool = false,
        showDivider: Bool = true,
        onTap: (() -> Void)? = nil,
        spokenLabel: String? = nil,
        checked: Bool? = nil,
        struck: Bool = false,
        titleLines: Int? = nil,
        onRemove: (() -> Void)? = nil,
        removeLabel: String = "",
        @ViewBuilder trailing: @escaping () -> Trailing
    ) {
        self.spokenLabel = spokenLabel
        self.checked = checked
        self.struck = struck
        self.titleLines = titleLines
        self.onRemove = onRemove
        self.removeLabel = removeLabel
        self.glyph = glyph
        self.title = title
        self.subtitle = subtitle
        self.subtitleFontSize = subtitleFontSize
        self.subtitleColor = subtitleColor
        self.titleColor = titleColor
        self.titleFontSize = titleFontSize
        self.titleWeight = titleWeight
        self.showChevron = showChevron
        self.showDivider = showDivider
        self.onTap = onTap
        self.trailing = trailing
    }

    private var dividerLeadingInset: CGFloat {
        if glyph != nil || checked != nil {
            return DouDouTheme.rowHorizontalPadding
                + IconDisc.size(scale)
                + DouDouTheme.rowSpacing
        } else {
            return DouDouTheme.rowHorizontalPadding
        }
    }

    private var main: some View {
        Button(action: { onTap?() }) {
            HStack(spacing: DouDouTheme.rowSpacing) {
                if let checked {
                    Image(systemName: checked ? "checkmark.circle.fill" : "circle")
                        .sized(D.Icon.regular)          // Apple's own circle, at the size of the words beside it
                        .foregroundStyle(DouDouTheme.jade)
                        .frame(width: IconDisc.size(scale))          // words start where they do beside a disc
                } else if let glyph {
                    IconDisc(glyph: glyph)
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(.system(size: titleFontSize * scale, weight: titleWeight))
                        .foregroundStyle(titleColor)
                        .strikethrough(struck)
                        .lineLimit(titleLines)
                        .multilineTextAlignment(.leading)

                    if let subtitle, !subtitle.isEmpty {
                        Text(subtitle)
                            .font(.system(size: subtitleFontSize * scale, weight: .regular))
                            .foregroundStyle(subtitleColor)
                            .multilineTextAlignment(.leading)
                    }
                }
                .opacity(struck ? 0.7 : 1)
                .frame(maxWidth: .infinity, alignment: .leading)

                trailing()

                if showChevron {
                    Image(systemName: "chevron.right")
                        .font(.system(size: DouDouTheme.smallText * scale, weight: .semibold))
                        .foregroundStyle(DouDouTheme.jade)
                }
            }
            .padding(.leading, DouDouTheme.rowHorizontalPadding)
            .padding(.trailing, onRemove == nil ? DouDouTheme.rowHorizontalPadding : 0)
            .padding(.vertical, DouDouTheme.rowVerticalPadding)
            .frame(minHeight: DouDouTheme.minRowHeight * scale)
            .contentShape(Rectangle())
        }
        .buttonStyle(RowPress())
        .allowsHitTesting(onTap != nil)          // a row with nothing to open does not light up when touched
        .accessibilityRemoveTraits(onTap == nil ? .isButton : [])
        .accessibilityLabel(spokenLabel ?? (title + (subtitle.map { "，" + $0 } ?? "")))
    }

    var body: some View {
        HStack(spacing: 0) {
            main
            if let onRemove {
                Button(action: onRemove) {
                    Image(systemName: "xmark").sized(D.Text.body, .semibold).foregroundStyle(D.quietInk)
                        .frame(width: D.Tap.min, height: D.Tap.button)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(removeLabel)
            }
        }
        .overlay(alignment: .bottom) {
            if showDivider {
                Rectangle()
                    .fill(DouDouTheme.divider)
                    .frame(height: 1)
                    .padding(.leading, dividerLeadingInset)
                    .padding(.trailing, DouDouTheme.rowHorizontalPadding)
            }
        }
    }
}

extension ListRow where Trailing == EmptyView {
    /// A row with nothing on its right. (Spelled out so the compiler never has to guess the `Trailing` type.)
    init(glyph: DouDouGlyph? = nil, title: String, subtitle: String? = nil, titleFontSize: CGFloat = D.Text.body, titleWeight: Font.Weight = .semibold,
         showChevron: Bool = false, showDivider: Bool = true, onTap: (() -> Void)? = nil, spokenLabel: String? = nil) {
        self.init(glyph: glyph, title: title, subtitle: subtitle, titleFontSize: titleFontSize, titleWeight: titleWeight, showChevron: showChevron,
                  showDivider: showDivider, onTap: onTap, spokenLabel: spokenLabel, trailing: { EmptyView() })
    }
}

// MARK: - 7. Tabbed Card (tabs with icons; the screen handles swiping)

struct TabItem: Identifiable {
    let name: String
    let icon: String
    var spokenLabel: String? = nil
    var id: String { name }
}

struct TabbedCard<Content: View>: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let tabs: [TabItem]
    @Binding var selectedIndex: Int
    var onSelect: ((Int) -> Void)? = nil          // lets the screen animate the change (a swipe uses the same path)
    @ViewBuilder var content: () -> Content

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        ListCard {
            // Five tabs share the width; if they ever don't fit (the largest text), the strip scrolls sideways instead.
            ViewThatFits(in: .horizontal) {
                strip(fill: true)
                ScrollView(.horizontal, showsIndicators: false) { strip(fill: false) }
            }
            content()
        }
    }

    private func strip(fill: Bool) -> some View {
        HStack(spacing: 0) {
            ForEach(Array(tabs.enumerated()), id: \.offset) { index, tab in
                let isSelected = index == selectedIndex
                if index > 0 {
                    // Faint divider between tabs only: as tall as the icon + text area, centred, clear of the selected underline.
                    Rectangle()
                        .fill(DouDouTheme.divider)
                        .frame(width: 1, height: 40 * scale)
                }
                Button(action: { if let onSelect { onSelect(index) } else { selectedIndex = index } }) {
                    VStack(spacing: 2) {
                        Image(systemName: tab.icon)
                            .font(.system(size: D.Text.body * scale, weight: .semibold))
                        Text(tab.name)
                            .font(.system(size: D.Text.tab * scale, weight: isSelected ? .semibold : .regular))
                            .lineLimit(1)
                    }
                    .foregroundStyle(isSelected ? DouDouTheme.jade : DouDouTheme.quietInk)
                    .padding(.horizontal, 10)
                    .frame(maxWidth: fill ? .infinity : nil, minHeight: DouDouTheme.minTapTarget * scale + 12)
                    .frame(minWidth: 68)
                    .contentShape(Rectangle())
                    .overlay(alignment: .bottom) {
                        Rectangle()
                            .fill(isSelected ? DouDouTheme.jade : DouDouTheme.divider)
                            .frame(height: isSelected ? DouDouTheme.tabUnderline : 1)
                    }
                }
                .buttonStyle(RowPress())
                .accessibilityLabel(tab.spokenLabel ?? tab.name)
                .accessibilityAddTraits(isSelected ? .isSelected : [])
            }
        }
    }
}

// MARK: - Swiping between pages

/// The dots under something she can swipe: the filled one is the page on screen. Not a button.
struct PageDots: View {
    let count: Int
    let index: Int

    var body: some View {
        HStack(spacing: D.Space.gap) {
            ForEach(0..<count, id: \.self) { Circle().fill($0 == index ? Color.jade : D.Dot.off).frame(width: D.Dot.size, height: D.Dot.size) }
        }
        .accessibilityHidden(true)          // the tabs or step words already say it
    }
}

extension View {
    /// A clearly sideways swipe turns the page: +1 for a swipe to the left (next), -1 to the right (back).
    /// Simultaneous, so the screen still scrolls up and down and anything tappable inside still works.
    func swipePages(_ turn: @escaping (Int) -> Void) -> some View {
        contentShape(Rectangle())
            .simultaneousGesture(DragGesture(minimumDistance: D.Swipe.start).onEnded { drag in
                let x = drag.translation.width, y = drag.translation.height
                guard abs(x) > D.Swipe.distance, abs(x) > abs(y) * D.Swipe.sideways else { return }
                turn(x < 0 ? 1 : -1)
            })
    }
}

// MARK: - 8. Status Pill (Medicine & Task States)

enum DoseStatus {
    case taken
    case upcoming
    case missed
    case skipped      // she chose to skip it, or only some of the pills were taken: neutral, not an alert
}

struct StatusPill: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let status: DoseStatus
    var text: String? = nil          // the words, when more than the standard label is needed (a time, 2/3)
    var meaning: String? = nil       // the small English line under them (EN toggle on)

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        HStack(spacing: 5) {
            if status == .upcoming {
                Image(systemName: "alarm.fill")
                    .font(.system(size: D.Text.pill * scale, weight: .semibold))
            } else if status == .missed {
                Image(systemName: "exclamationmark.circle.fill")
                    .font(.system(size: D.Text.pill * scale, weight: .semibold))
            }
            VStack(spacing: 0) {
                Text(text ?? label)
                    .font(.system(size: D.Text.pill * scale, weight: .semibold))
                    .lineLimit(1)
                if let meaning, !meaning.isEmpty {
                    Text(meaning)
                        .font(.system(size: DouDouTheme.smallText * scale, weight: .regular))
                        .lineLimit(1)
                }
            }
        }
        .foregroundStyle(foreground)
        .padding(.horizontal, 10)
        .frame(minHeight: 28 * scale)
        .background(background)
        .clipShape(Capsule())
        .overlay(
            Capsule()
                .stroke(borderColor, lineWidth: status == .taken ? 0 : 1)
        )
    }

    private var label: String {
        switch status {
        case .taken: return "吃了"
        case .upcoming: return "还没到"
        case .missed: return "没记录"
        case .skipped: return "跳过"
        }
    }

    private var background: Color {
        switch status {
        case .taken: return DouDouTheme.celadon
        case .upcoming: return .white
        case .missed: return DouDouTheme.softRed
        case .skipped: return DouDouTheme.parchment
        }
    }

    private var foreground: Color {
        switch status {
        case .taken: return DouDouTheme.jadeInk
        case .upcoming, .missed, .skipped: return DouDouTheme.ink
        }
    }

    private var borderColor: Color {
        switch status {
        case .taken: return .clear
        case .upcoming: return DouDouTheme.jade
        case .missed: return DouDouTheme.ring
        case .skipped: return .clear
        }
    }
}

// MARK: - 9. Action Buttons & Toggle Chip

/// Every button: the look says what it is for (`ButtonLook`), the colours and states come from `ButtonFill`.
struct DouDouButton: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let look: ButtonLook
    let title: String
    var glyph: DouDouGlyph? = nil
    var meaning: String? = nil               // the small English line under the words (EN toggle on)
    var minHeight: CGFloat = D.Tap.button
    var titleSize: CGFloat = D.Text.body
    var fillsWidth = true                    // false: only as wide as its words
    var spoken: String? = nil                // what VoiceOver reads; the words if left out
    let action: () -> Void

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    private var english: String? { meaning?.isEmpty == false ? meaning : nil }

    var body: some View {
        Button(action: action) {
            VStack(spacing: 0) {
                HStack(spacing: D.Space.inline * 2) {
                    if let glyph {
                        glyph.image(size: D.Text.body * scale, weight: .semibold)
                    }
                    Text(title)
                        .font(.system(size: titleSize * scale, weight: .semibold))
                }
                if let english {
                    Text(english)
                        .font(.system(size: DouDouTheme.smallText * scale, weight: .regular))
                }
            }
            .multilineTextAlignment(.center)
            .padding(.horizontal, fillsWidth ? D.Space.inset : D.Space.edge)
            .padding(.vertical, D.Space.inline)
            .frame(maxWidth: fillsWidth ? .infinity : nil, minHeight: minHeight)          // 44 at every text size; taller only if the words need it
        }
        .buttonStyle(ButtonFill(look))
        .accessibilityLabel(spoken ?? [title, english].compactMap { $0 }.joined(separator: ", "))
    }
}

/// A chip's fill and words in every state: white with a jade line and jade-ink words, or solid jade once chosen.
private struct ChipFill<S: InsettableShape>: ButtonStyle {
    let chosen: Bool
    let shape: S
    var grows = false          // a day circle: drawn at its own size inside a 44 pt press area as wide as its share of the row
    @Environment(\.isEnabled) private var enabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .foregroundStyle(chosen ? Color.white : DouDouTheme.jadeInk)
            .background(fill(pressed: configuration.isPressed), in: shape)
            .overlay(shape.strokeBorder(DouDouTheme.jade, lineWidth: 1))          // one-off: the 1 pt line of every control
            .frame(maxWidth: grows ? .infinity : nil, minHeight: grows ? D.Tap.min : nil)
            .contentShape(Rectangle())
            .opacity(enabled ? 1 : D.disabled)
    }

    private func fill(pressed: Bool) -> Color {
        if chosen { return pressed ? DouDouTheme.jadeInk : DouDouTheme.jade }
        return pressed ? DouDouTheme.celadon : .white
    }
}

/// S M T W T F S, Sunday first: the days an alarm or a medicine repeats on. 0 is Sunday. VoiceOver says the full name.
struct DayCircles: View {
    let isOn: (Int) -> Bool
    let press: (Int) -> Void

    var body: some View {
        HStack(spacing: D.Space.inline) {
            ForEach(0..<7, id: \.self) { day in
                Button { press(day) } label: {
                    Text(WeekName.letters[day]).sized(D.Text.note, .semibold)
                        .frame(width: 38, height: 38)          // one-off: seven across her phone, 4 pt apart
                }
                .buttonStyle(ChipFill(chosen: isOn(day), shape: Circle(), grows: true))
                .accessibilityLabel(WeekName.full[day])
                .accessibilityAddTraits(isOn(day) ? .isSelected : [])
            }
        }
    }
}

struct DouDouChip: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let title: String
    var meaning: String? = nil               // small English line under the words
    let isChosen: Bool
    var fillsWidth = false
    let action: () -> Void

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    /// A chip that is a plain on/off switch, like the EN chip.
    init(title: String, isChosen: Binding<Bool>, onToggle: ((Bool) -> Void)? = nil) {
        self.title = title
        self.isChosen = isChosen.wrappedValue
        self.action = { isChosen.wrappedValue.toggle(); onToggle?(isChosen.wrappedValue) }
    }

    /// A chip in a row of choices: the screen decides which one is chosen.
    init(title: String, meaning: String? = nil, isChosen: Bool, fillsWidth: Bool = true, action: @escaping () -> Void) {
        self.title = title
        self.meaning = meaning
        self.isChosen = isChosen
        self.fillsWidth = fillsWidth
        self.action = action
    }

    var body: some View {
        Button(action: action) {
            VStack(spacing: 0) {
                Text(title)
                    .font(.system(size: D.Text.tab * scale, weight: isChosen ? .semibold : .regular))
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                if let meaning, !meaning.isEmpty {
                    Text(meaning)
                        .font(.system(size: DouDouTheme.smallText * scale, weight: .regular))
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                }
            }
            .padding(.horizontal, 11)
            .frame(maxWidth: fillsWidth ? .infinity : nil, minHeight: DouDouTheme.chipHeight * scale)
            .contentShape(RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius))
        }
        .buttonStyle(ChipFill(chosen: isChosen, shape: RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius)))
        .accessibilityAddTraits(isChosen ? .isSelected : [])
    }
}

// MARK: - 10. Soft-Red Undo Alert Bar

struct UndoAlertBar: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let message: String
    var actionTitle: String = "撤销"
    let onUndo: () -> Void

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        HStack(spacing: 8) {
            HStack(spacing: 7) {
                Image(systemName: "exclamationmark.circle.fill")
                    .font(.system(size: D.Text.body * scale, weight: .semibold))
                Text(message)
                    .font(.system(size: D.Text.body * scale, weight: .regular))
            }
            .foregroundStyle(DouDouTheme.ink)

            Spacer()

            Button(actionTitle, action: onUndo)
                .font(.system(size: D.Text.body * scale, weight: .semibold))
                .foregroundStyle(DouDouTheme.jade)
                .underline()
                .padding(.horizontal, 6)
                .frame(minHeight: DouDouTheme.minTapTarget * scale)
                .buttonStyle(.plain)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 4)
        .frame(minHeight: DouDouTheme.minTapTarget * scale)
        .background(DouDouTheme.softRed)
        .clipShape(RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius))
        .overlay(
            RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius)
                .stroke(DouDouTheme.ring, lineWidth: 1)
        )
    }
}

// MARK: - 11. Talk Bar
// The talk bar is `TalkBar` in Parts/Buttons.swift: the app's own capsule with voice bars, breathing and phase captions, 80 pt tall.

// MARK: - Text field

/// The one text box: white, a 1 pt jade line (2 pt while typing), 17 pt words. Pass the screen's own focus as `writing`.
struct FieldBox: ViewModifier {
    let writing: Bool
    @Environment(\.isEnabled) private var enabled

    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: D.Radius.box)
        content
            .sized(D.Text.body)
            .padding(.horizontal, D.Space.edge)
            .frame(minHeight: D.Tap.min)
            .background(Color.white, in: shape)
            .overlay(shape.strokeBorder(Color.jade, lineWidth: writing ? 2 : 1))
            .opacity(enabled ? 1 : D.disabled)
    }
}

extension View {
    func fieldBox(writing: Bool) -> some View { modifier(FieldBox(writing: writing)) }
}

/// A text box that keeps its own focus, for screens that don't need to move it.
struct DouDouField: View {
    let hint: String
    @Binding var text: String
    @FocusState private var writing: Bool

    var body: some View {
        TextField(hint, text: $text)
            .focused($writing)
            .submitLabel(.done)
            .fieldBox(writing: writing)
    }
}

/// The small English line under the Chinese while EN is on.
struct EnglishLine: View {
    let words: String
    let on: Bool

    var body: some View {
        if on && !words.isEmpty { Text(words).sized(D.Text.small).foregroundStyle(D.quietInk) }
    }
}

// MARK: - Tag

/// The one small capsule tag. Quiet (celadon, such as 新) or solid (jade, the guide's badge).
struct DouDouTag: View {
    let words: String
    var icon: String? = nil
    var solid = false

    var body: some View {
        HStack(spacing: D.Space.inline) {
            if let icon { Image(systemName: icon).sized(solid ? D.Text.tab : D.Text.pill, .semibold) }
            Text(words).sized(solid ? D.Text.tab : D.Text.pill, .semibold)
        }
        .foregroundStyle(solid ? Color.white : Color.jadeInk)
        .padding(.horizontal, solid ? D.Space.inset : D.Space.gap)
        .padding(.vertical, solid ? D.Space.inline : D.Space.line)
        .background(solid ? Color.jade : Color.celadon, in: Capsule())
    }
}
