import SwiftUI

/// The first-time guide: DouDou's words for this step, and one button. It sits above whatever he is showing, so she does each step for real.
struct TourCard: View {
    let step: TourStep
    let index: Int
    let english: Bool
    let next: () -> Void
    let skip: () -> Void
    let again: () -> Void
    let back: () -> Void
    let decline: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.inline) {
            HStack(spacing: D.Space.gap) {
                HStack(spacing: D.Space.inline) {
                    Image(systemName: "graduationcap.fill").sized(D.Text.heading, .medium)
                    Text(english ? "新手指南 · Guide" : "新手指南").sized(D.Text.heading, .medium)
                }
                .foregroundStyle(.white)
                .padding(.horizontal, D.Space.inset)
                .frame(minHeight: 28)
                .background(Color.jade, in: Capsule())
                .accessibilityAddTraits(.isHeader)
                HStack(spacing: D.Space.inline) {
                    ForEach(0..<Tour.steps.count, id: \.self) { Circle().fill($0 == index ? Color.jade : Color.jade.opacity(0.25)).frame(width: 7, height: 7) }
                }
                .accessibilityHidden(true)
                Spacer(minLength: 4)
                Button(action: skip) {
                    Text("跳过").sized(D.Text.body, .semibold).foregroundStyle(Color.jade).frame(minWidth: D.Tap.min, minHeight: D.Tap.min).contentShape(Rectangle())
                }
                .buttonStyle(SoftPress())
                .accessibilityIdentifier("tourSkip")
            }
            .frame(minHeight: D.Tap.min)
            HStack(alignment: .top, spacing: D.Space.inset) {
                Image("GoatScholar").resizable().scaledToFit().frame(width: 64, height: 80).accessibilityHidden(true)          // DouDou in his scholar robes: this is the guide
                VStack(alignment: .leading, spacing: D.Space.inline) {
                    Text(step.show).sized(D.Text.body, .semibold).lineSpacing(3).multilineTextAlignment(.leading).lineLimit(nil).minimumScaleFactor(1).fixedSize(horizontal: false, vertical: true)          // as tall as the words need
                    if english { Text(step.english).sized(D.Text.small).foregroundStyle(D.quietInk).lineLimit(nil).fixedSize(horizontal: false, vertical: true) }
                }
                .layoutPriority(1)
                Spacer(minLength: 0)
            }
            .contentShape(Rectangle())
            .onTapGesture(perform: again)
            HStack(spacing: D.Space.gap) {
                if step.choice {
                    Button(action: decline) {
                        Text("不要").sized(D.Text.body, .semibold).foregroundStyle(Color.ink)
                            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                            .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
                            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
                    }
                    .buttonStyle(SoftPress())
                    .accessibilityIdentifier("tourNo")
                }
                Button(action: next) {
                    Text(step.button).sized(D.Text.body, .semibold).foregroundStyle(.white)
                        .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                        .background { SolidBackground(shape: RoundedRectangle(cornerRadius: D.Radius.box)) }
                        .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
                }
                .buttonStyle(SoftPress())
                .accessibilityIdentifier("tourNext")
            }
        }
        .padding(.horizontal, D.Space.inset)
        .padding(.top, D.Space.inline)
        .padding(.bottom, D.Space.inset)
        .frame(maxWidth: .infinity, alignment: .leading)          // exactly the screen's width, never wider
        .fixedSize(horizontal: false, vertical: true)
        .background {          // its own colour, so it is plainly the guide; the shadow is on the box only, never on its words or buttons
            RoundedRectangle(cornerRadius: D.Radius.box).fill(Color(hex: 0xDDF3EC)).shadow(color: Color.black.opacity(0.18), radius: 8, y: 4)  // one-off: to become the card shadow in the visual step
        }
        .gesture(DragGesture(minimumDistance: 30).onEnded { drag in
            guard abs(drag.translation.width) > abs(drag.translation.height) * 1.5 else { return }
            if drag.translation.width < 0 { next() } else { back() }          // swipe left: next step; right: the one before
        })
        .accessibilityElement(children: .contain)
        .accessibilityAction(named: "下一步", next)
        .accessibilityAction(named: "上一步", back)
    }
}

/// Where the guide is pointing: the button's frame and which side the hand sits on. It is drawn once, at the very top of the screen, so nothing covers it.
struct TourPoint: Equatable {
    let frame: Anchor<CGRect>
    let above: Bool
}

struct TourPointKey: PreferenceKey {
    static var defaultValue: [TourPoint] = []
    static func reduce(value: inout [TourPoint], nextValue: () -> [TourPoint]) { value.append(contentsOf: nextValue()) }
}

/// Marks a real button the guide points at. Nothing is drawn on the button itself.
struct TourGlow: ViewModifier {
    enum Arrow { case above, below }
    let on: Bool
    let arrow: Arrow

    func body(content: Content) -> some View {
        content.anchorPreference(key: TourPointKey.self, value: .bounds) { on ? [TourPoint(frame: $0, above: arrow == .above)] : [] }
    }
}

/// The pointer's triangle, point up.
struct TourTriangle: Shape {
    func path(in rect: CGRect) -> Path {
        var p = Path()
        p.move(to: CGPoint(x: rect.midX, y: rect.minY))
        p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
        p.addLine(to: CGPoint(x: rect.minX, y: rect.maxY))
        p.closeSubpath()
        return p
    }
}

/// The guide's pointer: a green triangle with a white 3 pt edge that bobs 20 pt. It glides from one button to the next as the guide moves on.
struct TourHand: View {
    let points: [TourPoint]
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var bob = false

    var body: some View {
        GeometryReader { proxy in
            if let point = points.first {
                let r = proxy[point.frame]
                // Pointing up at a button above it, down at a button below it. The tip touches the button's edge, then bounces away and back.
                let turn: Double = point.above ? 180 : 0          // clockwise from pointing up
                let phi = turn * .pi / 180
                let width: CGFloat = 34, height: CGFloat = 40
                let d = -height / 2          // the tip is above the triangle's centre
                let gap: CGFloat = bob ? -4 : 16          // closest: the tip pushes 4 pt into the button, so it clearly touches it
                let tipX = r.midX
                let tipY = point.above ? r.minY : r.maxY
                let x = tipX + d * sin(phi) - sin(phi) * gap
                let y = tipY - d * cos(phi) + cos(phi) * gap
                TourTriangle()
                    .fill(D.pointer)          // the guide's green pointer
                    .overlay(TourTriangle().stroke(Color.white, style: StrokeStyle(lineWidth: 3, lineJoin: .round)))          // white 3 pt edge
                    .frame(width: width, height: height)
                    .rotationEffect(.degrees(turn))
                    .position(x: min(max(x, 30), proxy.size.width - 30), y: y)
                    .animation(.easeInOut(duration: 0.6), value: r)
                    .animation(still ? nil : .easeInOut(duration: 0.45).repeatForever(autoreverses: true), value: bob)
                    .accessibilityHidden(true)
            }
        }
        .allowsHitTesting(false)
        .task { guard !still else { return }; bob = true }
    }
}
