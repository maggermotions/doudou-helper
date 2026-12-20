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
    @ViewBuilder var trailing: () -> Trailing

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    init(
        showBack: Bool = true,
        backTitle: String = "Back",
        onBack: (() -> Void)? = nil,
        @ViewBuilder trailing: @escaping () -> Trailing = { EmptyView() }
    ) {
        self.showBack = showBack
        self.backTitle = backTitle
        self.onBack = onBack
        self.trailing = trailing
    }

    var body: some View {
        HStack {
            if showBack {
                Button(action: { onBack?() }) {
                    HStack(spacing: 4) {
                        Image(systemName: "chevron.left")
                            .font(.system(size: 16 * scale, weight: .semibold))
                        Text(backTitle)
                            .font(.system(size: 17 * scale, weight: .semibold))
                    }
                    .foregroundStyle(DouDouTheme.jade)
                    .frame(minHeight: DouDouTheme.minTapTarget * scale)
                    .padding(.horizontal, 2)
                }
                .buttonStyle(.plain)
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
                .font(.system(size: 17 * scale, weight: .regular))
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

// MARK: - 3. Glanceable Home Tiles & Row

enum GlanceableTileKind {
    case bus
    case weather
    case todo

    var gradient: LinearGradient {
        switch self {
        case .bus:
            return LinearGradient(colors: [DouDouTheme.busTop, DouDouTheme.busBottom], startPoint: .top, endPoint: .bottom)
        case .weather:
            return LinearGradient(colors: [DouDouTheme.weatherTop, DouDouTheme.weatherBottom], startPoint: .top, endPoint: .bottom)
        case .todo:
            return LinearGradient(colors: [DouDouTheme.todoTop, DouDouTheme.todoBottom], startPoint: .top, endPoint: .bottom)
        }
    }

    var borderColor: Color {
        switch self {
        case .bus: return DouDouTheme.busBorder
        case .weather: return DouDouTheme.weatherBorder
        case .todo: return DouDouTheme.todoBorder
        }
    }

    var foregroundColor: Color {
        switch self {
        case .bus: return DouDouTheme.busInk
        case .weather: return DouDouTheme.weatherInk
        case .todo: return DouDouTheme.todoInk
        }
    }
}

struct GlanceableTileData: Identifiable {
    let id = UUID()
    let kind: GlanceableTileKind
    let label: String
    let value: String
    let detail: String
    var onTap: (() -> Void)? = nil
}

struct GlanceableTileRow: View {
    let tiles: [GlanceableTileData]
    var spacing: CGFloat = 8

    var body: some View {
        HStack(spacing: spacing) {
            ForEach(tiles) { tile in
                GlanceableTile(
                    kind: tile.kind,
                    label: tile.label,
                    value: tile.value,
                    detail: tile.detail,
                    onTap: tile.onTap
                )
            }
        }
    }
}

struct GlanceableTile: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let kind: GlanceableTileKind
    let label: String
    let value: String
    let detail: String
    var onTap: (() -> Void)? = nil

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        Button(action: { onTap?() }) {
            VStack(spacing: 1) {
                Text(label)
                    .font(.system(size: DouDouTheme.smallText * scale, weight: .semibold))
                Text(value)
                    .font(.system(size: 19 * scale, weight: .bold))
                Text(detail)
                    .font(.system(size: DouDouTheme.smallText * scale, weight: .regular))
            }
            .foregroundStyle(kind.foregroundColor)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity, minHeight: 78 * scale)
            .padding(.horizontal, 6)
            .padding(.vertical, 8)
            .background(kind.gradient)
            .clipShape(RoundedRectangle(cornerRadius: DouDouTheme.tileCornerRadius))
            .overlay(
                RoundedRectangle(cornerRadius: DouDouTheme.tileCornerRadius)
                    .stroke(kind.borderColor, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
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
                .font(.system(size: DouDouTheme.smallText * scale, weight: .medium))
                .foregroundStyle(DouDouTheme.quietInk)
                .padding(.leading, 4)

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
        .clipShape(RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius))
        .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)
    }
}

// MARK: - 5. Icon Disc

struct IconDisc: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let glyph: DouDouGlyph

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        let discSize = DouDouTheme.discBaseSize * scale
        ZStack {
            Circle()
                .fill(DouDouTheme.celadon)
            glyph.image(size: 17 * scale, weight: .semibold)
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
    var titleColor: Color = DouDouTheme.ink
    var titleFontSize: CGFloat = 17
    var titleWeight: Font.Weight = .semibold
    var showChevron: Bool = false
    var showDivider: Bool = true
    var onTap: (() -> Void)? = nil
    @ViewBuilder var trailing: () -> Trailing

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    init(
        glyph: DouDouGlyph? = nil,
        title: String,
        subtitle: String? = nil,
        titleColor: Color = DouDouTheme.ink,
        titleFontSize: CGFloat = 17,
        titleWeight: Font.Weight = .semibold,
        showChevron: Bool = false,
        showDivider: Bool = true,
        onTap: (() -> Void)? = nil,
        @ViewBuilder trailing: @escaping () -> Trailing = { EmptyView() }
    ) {
        self.glyph = glyph
        self.title = title
        self.subtitle = subtitle
        self.titleColor = titleColor
        self.titleFontSize = titleFontSize
        self.titleWeight = titleWeight
        self.showChevron = showChevron
        self.showDivider = showDivider
        self.onTap = onTap
        self.trailing = trailing
    }

    private var dividerLeadingInset: CGFloat {
        if glyph != nil {
            return DouDouTheme.rowHorizontalPadding
                + (DouDouTheme.discBaseSize * scale)
                + DouDouTheme.rowSpacing
        } else {
            return DouDouTheme.rowHorizontalPadding
        }
    }

    var body: some View {
        Button(action: { onTap?() }) {
            HStack(spacing: DouDouTheme.rowSpacing) {
                if let glyph {
                    IconDisc(glyph: glyph)
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(.system(size: titleFontSize * scale, weight: titleWeight))
                        .foregroundStyle(titleColor)
                        .multilineTextAlignment(.leading)

                    if let subtitle, !subtitle.isEmpty {
                        Text(subtitle)
                            .font(.system(size: DouDouTheme.smallText * scale, weight: .regular))
                            .foregroundStyle(DouDouTheme.quietInk)
                            .multilineTextAlignment(.leading)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                trailing()

                if showChevron {
                    Image(systemName: "chevron.right")
                        .font(.system(size: DouDouTheme.smallText * scale, weight: .semibold))
                        .foregroundStyle(DouDouTheme.jadeEdge)
                }
            }
            .padding(.horizontal, DouDouTheme.rowHorizontalPadding)
            .padding(.vertical, DouDouTheme.rowVerticalPadding)
            .frame(minHeight: DouDouTheme.minRowHeight * scale)
            .contentShape(Rectangle())
        }
        .buttonStyle(DouDouRowPressStyle())
        .overlay(alignment: .bottom) {
            if showDivider {
                Rectangle()
                    .fill(DouDouTheme.celadon)
                    .frame(height: 1)
                    .padding(.leading, dividerLeadingInset)
                    .padding(.trailing, DouDouTheme.rowHorizontalPadding)
            }
        }
    }
}

struct DouDouRowPressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(configuration.isPressed ? DouDouTheme.press : Color.white)
    }
}

// MARK: - 7. Tabbed Card Strip

struct TabbedCard<Content: View>: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let tabs: [String]
    @Binding var selectedIndex: Int
    @ViewBuilder var content: () -> Content

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        ListCard {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 0) {
                    ForEach(Array(tabs.enumerated()), id: \.offset) { index, tab in
                        let isSelected = index == selectedIndex
                        Button(action: { selectedIndex = index }) {
                            Text(tab)
                                .font(.system(size: 15 * scale, weight: isSelected ? .semibold : .regular))
                                .foregroundStyle(isSelected ? DouDouTheme.jade : DouDouTheme.quietInk)
                                .padding(.horizontal, 10)
                                .frame(minWidth: 68, minHeight: DouDouTheme.minTapTarget * scale)
                                .background(Color.white)
                                .overlay(alignment: .bottom) {
                                    Rectangle()
                                        .fill(isSelected ? DouDouTheme.jade : DouDouTheme.celadon)
                                        .frame(height: isSelected ? 2.5 : 1)
                                }
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            content()
        }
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
                    .font(.system(size: DouDouTheme.smallText * scale, weight: .semibold))
            } else if status == .missed {
                Image(systemName: "exclamationmark.circle.fill")
                    .font(.system(size: DouDouTheme.smallText * scale, weight: .semibold))
            }
            VStack(spacing: 0) {
                Text(text ?? label)
                    .font(.system(size: DouDouTheme.smallText * scale, weight: .semibold))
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
        case .upcoming: return DouDouTheme.jadeEdge
        case .missed: return DouDouTheme.ring
        case .skipped: return .clear
        }
    }
}

// MARK: - 9. Action Buttons & Toggle Chip

enum DouDouButtonVariant {
    case solid
    case soft
    case plain
    case emergencyCall
}

struct DouDouButton: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let variant: DouDouButtonVariant
    let title: String
    var glyph: DouDouGlyph? = nil
    let action: () -> Void

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                if let glyph {
                    glyph.image(size: 18 * scale, weight: .semibold)
                }
                Text(title)
                    .font(.system(size: 17 * scale, weight: variant == .emergencyCall ? .bold : .semibold))
            }
            .foregroundStyle(foregroundColor)
            .frame(maxWidth: .infinity, minHeight: DouDouTheme.minTapTarget * scale)
            .padding(.horizontal, 14)
            .background(backgroundColor)
            .clipShape(RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius))
            .overlay(
                RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius)
                    .stroke(borderColor, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
    }

    private var backgroundColor: Color {
        switch variant {
        case .solid: return DouDouTheme.jade
        case .soft: return DouDouTheme.celadon
        case .plain: return .white
        case .emergencyCall: return DouDouTheme.ring
        }
    }

    private var foregroundColor: Color {
        switch variant {
        case .solid, .emergencyCall: return .white
        case .soft, .plain: return DouDouTheme.jadeInk
        }
    }

    private var borderColor: Color {
        switch variant {
        case .solid: return DouDouTheme.jade
        case .soft, .plain: return DouDouTheme.jadeEdge
        case .emergencyCall: return DouDouTheme.ring
        }
    }
}

struct DouDouChip: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    let title: String
    @Binding var isChosen: Bool
    var onToggle: ((Bool) -> Void)? = nil

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        Button(action: {
            isChosen.toggle()
            onToggle?(isChosen)
        }) {
            Text(title)
                .font(.system(size: 15 * scale, weight: isChosen ? .semibold : .regular))
                .foregroundStyle(isChosen ? .white : DouDouTheme.ink)
                .padding(.horizontal, 11)
                .frame(minHeight: DouDouTheme.minTapTarget * scale)
                .background(isChosen ? DouDouTheme.jade : .white)
                .clipShape(RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius))
                .overlay(
                    RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius)
                        .stroke(isChosen ? DouDouTheme.jade : DouDouTheme.jadeEdge, lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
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
                    .font(.system(size: 16 * scale, weight: .semibold))
                Text(message)
                    .font(.system(size: 16 * scale, weight: .regular))
            }
            .foregroundStyle(DouDouTheme.ink)

            Spacer()

            Button(actionTitle, action: onUndo)
                .font(.system(size: 16 * scale, weight: .semibold))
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

// MARK: - 11. Primary Voice Talk Bar

struct TalkBar: View {
    @Environment(\.douDouScale) private var userScale
    @Environment(\.sizeCategory) private var sizeCategory
    @Binding var isListening: Bool
    var showHelper: Bool = true
    var helperText: String = "点一下，然后讲 · Tap once to speak"
    var onListeningChange: ((Bool) -> Void)? = nil
    var onKeyboardTap: (() -> Void)? = nil

    private var scale: CGFloat {
        DouDouScaleResolver.effectiveScale(userScale: userScale, sizeCategory: sizeCategory)
    }

    var body: some View {
        VStack(spacing: 6) {
            HStack(spacing: 8) {
                Button(action: {
                    isListening.toggle()
                    onListeningChange?(isListening)
                }) {
                    HStack(spacing: 8) {
                        Image(systemName: "mic.fill")
                            .font(.system(size: 20 * scale, weight: .bold))
                        Text(isListening ? "听紧…" : "讲嘢")
                            .font(.system(size: 21 * scale, weight: .bold))
                    }
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity, minHeight: DouDouTheme.talkButtonHeight * scale)
                    .background(talkGradient)
                    .clipShape(Capsule())
                    .overlay(
                        Capsule()
                            .stroke(Color(hex: 0xB5342B), lineWidth: 1)
                    )
                    .shadow(color: DouDouTheme.talkShadow, radius: 4, x: 0, y: 4)
                }
                .buttonStyle(.plain)

                if let onKeyboardTap {
                    let kbSize = DouDouTheme.minTapTarget * scale
                    Button(action: onKeyboardTap) {
                        Image(systemName: "keyboard.fill")
                            .font(.system(size: 18 * scale, weight: .semibold))
                            .foregroundStyle(DouDouTheme.jade)
                            .frame(width: kbSize, height: kbSize)
                            .background(Color.white)
                            .clipShape(Circle())
                            .overlay(
                                Circle()
                                    .stroke(DouDouTheme.jadeEdge, lineWidth: 1)
                            )
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("打字")
                }
            }

            if showHelper {
                Text(helperText)
                    .font(.system(size: DouDouTheme.smallText * scale, weight: .regular))
                    .foregroundStyle(DouDouTheme.quietInk)
                    .multilineTextAlignment(.center)
            }
        }
    }

    private var talkGradient: LinearGradient {
        if isListening {
            return LinearGradient(
                colors: [Color(hex: 0xA43029), Color(hex: 0x8F211C), Color(hex: 0x701512)],
                startPoint: .top,
                endPoint: .bottom
            )
        } else {
            return LinearGradient(
                colors: [Color(hex: 0xEA6354), Color(hex: 0xD8443A), Color(hex: 0xC2322A)],
                startPoint: .top,
                endPoint: .bottom
            )
        }
    }
}
