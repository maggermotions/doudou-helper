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
                    DouDouButton(look: .other, title: "不要", action: decline)
                    .accessibilityIdentifier("tourNo")
                }
                DouDouButton(look: .main, title: step.button, action: next)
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

/// Where the guide is pointing: the button's frame. The hand is drawn once, at the very top of the screen, so nothing covers it.
struct TourPoint: Equatable {
    let frame: Anchor<CGRect>
}

struct TourPointKey: PreferenceKey {
    static var defaultValue: [TourPoint] = []
    static func reduce(value: inout [TourPoint], nextValue: () -> [TourPoint]) { value.append(contentsOf: nextValue()) }
}

/// Marks a real button the guide points at. Nothing is drawn on the button itself.
struct TourGlow: ViewModifier {
    let on: Bool

    func body(content: Content) -> some View {
        content.anchorPreference(key: TourPointKey.self, value: .bounds) { on ? [TourPoint(frame: $0)] : [] }
    }
}

/// A white glove with the first finger up, like a computer's pointing hand. Our own drawing, on a 57 x 79 grid with the fingertip at (21, 0).
struct TourGlove: Shape {
    func path(in rect: CGRect) -> Path {
        func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: rect.minX + (x + 21) / 57 * rect.width, y: rect.minY + y / 79 * rect.height) }
        var p = Path()
        p.move(to: at(-6, 6))
        p.addCurve(to: at(6, 6), control1: at(-6, -2), control2: at(6, -2))          // fingertip
        p.addLine(to: at(6, 24))
        p.addCurve(to: at(17, 27), control1: at(8, 19), control2: at(17, 20))          // three curled fingers
        p.addCurve(to: at(27, 31), control1: at(19, 23), control2: at(27, 24))
        p.addCurve(to: at(36, 37), control1: at(30, 28), control2: at(36, 30))
        p.addLine(to: at(36, 46))
        p.addCurve(to: at(27, 68), control1: at(36, 58), control2: at(29, 64))
        p.addLine(to: at(-1, 68))
        p.addCurve(to: at(-17, 44), control1: at(-4, 60), control2: at(-12, 52))
        p.addCurve(to: at(-8, 37), control1: at(-21, 37), control2: at(-13, 31))          // thumb
        p.addLine(to: at(-6, 40))
        p.closeSubpath()
        p.addRoundedRect(in: CGRect(origin: at(-3, 68), size: CGSize(width: 32 / 57 * rect.width, height: 11 / 79 * rect.height)), cornerSize: CGSize(width: 2, height: 2))          // one-off: the cuff, on the drawing grid
        for (x, top, bottom) in [(6.0, 24.0, 35.0), (17, 27, 37), (27, 31, 39)] {          // between the curled fingers
            p.move(to: at(x, top))
            p.addLine(to: at(x, bottom))
        }
        return p
    }
}

/// The guide's pointer: the glove glides to each button and clicks it now and then, a thin ring showing round the fingertip while it does.
struct TourHand: View {
    let points: [TourPoint]
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var pressed = false

    var body: some View {
        GeometryReader { proxy in
            if let point = points.first {
                let r = proxy[point.frame]
                let size = D.Hand.size
                // The fingertip rests low on the button, so the words stay readable.
                let tip = CGPoint(x: r.midX, y: r.maxY - min(r.height / 4, D.Space.gap))
                ZStack {
                    if pressed || still {
                        Circle().stroke(Color.ink, lineWidth: D.Hand.line)
                            .frame(width: D.Hand.ring, height: D.Hand.ring)
                            .position(tip)
                    }
                    TourGlove()
                        .fill(Color.white)
                        .overlay(TourGlove().stroke(Color.ink, style: StrokeStyle(lineWidth: D.Hand.line, lineCap: .round, lineJoin: .round)))
                        .frame(width: size.width, height: size.height)
                        .shadow(color: DouDouTheme.handShadow, radius: D.Shadow.cardRadius, x: D.Hand.line, y: D.Hand.line)          // one-off: the pointer's own shadow, as in her recording
                        .position(x: tip.x + size.width * (0.5 - 21 / 57), y: tip.y + size.height / 2)
                }
                .animation(.easeInOut(duration: 0.6), value: r)
                .accessibilityHidden(true)
            }
        }
        .allowsHitTesting(false)
        .task {
            while !still && !Task.isCancelled {          // click, then rest
                try? await Task.sleep(for: .seconds(1))
                pressed = true
                try? await Task.sleep(for: .seconds(0.2))
                pressed = false
            }
        }
    }
}
