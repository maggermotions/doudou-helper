import SwiftUI

/// Hidden 都都: a tiny cloud that turns up once a day, at most, on a page with no 都都 picture.
/// Catch him while he peeks and he pops up; tap while he hides and he gets away. He never covers anything for long.
@MainActor
final class HideAndSeek: ObservableObject {
    static let size: CGFloat = 56          // the tiny cloud, and its press area (over D.Tap.min)
    static let grown: CGFloat = 200        // caught: big enough to enjoy
    static let poofSize: CGFloat = 120     // the empty cloud burst
    static let poofFrom: CGFloat = 0.5     // the burst starts this big
    static let poofTo: CGFloat = 1.1       // and ends this big
    static let hidesFor: TimeInterval = 2          // only horns and tail
    static let peeksFor: TimeInterval = 1.5        // eyes over the top: this is when she can catch him
    static let foundStays: TimeInterval = 3        // his bubble, before he goes
    static let waits: TimeInterval = 10            // no tap: he floats away
    static let oneIn = 3                           // chance per page opened, so it is a surprise
    static let settle: TimeInterval = 0.6          // let the page finish laying out first
    static let poofTime: TimeInterval = 0.9
    static let dashTime: TimeInterval = 0.7
    static let leaveTime: TimeInterval = 1.4       // floating or fading away
    static let floatUp: CGFloat = 40
    static let joltAngle: Double = 5               // degrees: the little jolt
    static let joltTime: TimeInterval = 0.08
    static let firstFrame: TimeInterval = 0.02      // the new picture is drawn before it starts to move
    static let popTime: TimeInterval = 0.4          // caught: the spring as he pops up
    static let ownTap: TimeInterval = 0.3          // a touch this soon after a tap on him is that same tap

    enum Spot { case top, bottomLeading, bottomTrailing }
    enum Stage { case hiding, caught, poof, dash, floating }

    @Published private(set) var stage: Stage?          // nil: not here
    @Published private(set) var spot = Spot.top
    @Published private(set) var peeking = false
    @Published private(set) var tilt: Double = 0
    @Published private(set) var gone = false           // where the leaving animation ends
    private var page: String?
    private var wants = false                          // this page won the draw
    private var tappedAt = Date.distantPast
    private var task: Task<Void, Never>?

    private var seenToday: Bool { Calendar.current.isDateInToday(Store.shared.seekDay) }

    func opened(_ new: String?) {
        guard new != page else { return }
        page = new
        leave()
        wants = new != nil && !seenToday && Int.random(in: 0..<Self.oneIn) == 0
    }

    func appear(in spots: [Spot], still: Bool) {
        guard wants, stage == nil, !seenToday, let picked = spots.randomElement() else { return }
        wants = false
        Store.shared.seekDay = Date()          // today's visit, however it ends
        spot = picked
        stage = .hiding
        task = Task { await hide(still: still) }
    }

    /// Returns what happened, so the page can say it aloud.
    func tap(still: Bool) -> Stage? {
        tappedAt = Date()
        guard stage == .hiding else { return nil }
        task?.cancel()
        tilt = 0
        if still || peeking {
            withAnimation(still ? nil : .spring(duration: Self.popTime)) { stage = .caught }
            task = Task {
                guard await pause(Self.foundStays) else { return }
                await goAway(Self.leaveTime)
            }
        } else {
            let poof = !Store.shared.seekDashNext          // the two ways of getting away take turns
            Store.shared.seekDashNext = poof
            stage = poof ? .poof : .dash
            task = Task { await goAway(poof ? Self.poofTime : Self.dashTime) }
        }
        return stage
    }

    /// She did something else: he is gone, without a sound.
    func touchedElsewhere() {
        guard stage != nil, Date().timeIntervalSince(tappedAt) > Self.ownTap else { return }
        leave()
    }

    /// The page got busy while he was still waiting to be found.
    func busy() {
        if stage == .hiding || stage == .floating { leave() }
    }

    func leave() {
        task?.cancel()
        task = nil
        stage = nil
        peeking = false
        gone = false
        tilt = 0
    }

    private func pause(_ seconds: TimeInterval) async -> Bool {
        try? await Task.sleep(for: .seconds(max(0, seconds)))
        return !Task.isCancelled
    }

    private func hide(still: Bool) async {
        let end = Date().addingTimeInterval(Self.waits)
        func wait(_ seconds: TimeInterval) async -> Bool { await pause(min(seconds, end.timeIntervalSinceNow)) }
        if still {
            peeking = true          // Reduce Motion: he just looks at her, so any tap catches him
            guard await wait(Self.waits) else { return }
        } else {
            while Date() < end {
                peeking = false
                guard await wait(Self.hidesFor / 2) else { return }
                for angle in [Self.joltAngle, -Self.joltAngle, 0] {
                    withAnimation(.easeInOut(duration: Self.joltTime)) { tilt = angle }
                    guard await pause(Self.joltTime) else { return }
                }
                guard await wait(Self.hidesFor / 2) else { return }
                if Date() >= end { break }
                peeking = true
                guard await wait(Self.peeksFor) else { return }
            }
        }
        stage = .floating
        await goAway(Self.leaveTime)
    }

    private func goAway(_ time: TimeInterval) async {
        guard await pause(Self.firstFrame) else { return }
        withAnimation(.easeIn(duration: time)) { gone = true }
        guard await pause(time) else { return }
        leave()
    }
}

struct HiddenDouDou: View {
    @ObservedObject var seek: HideAndSeek
    let english: Bool
    let say: (HideAndSeek.Stage) -> Void
    @Environment(\.accessibilityReduceMotion) private var still

    private var corner: UnitPoint { seek.spot == .top ? .topTrailing : seek.spot == .bottomLeading ? .bottomLeading : .bottomTrailing }

    var body: some View {
        switch seek.stage {
        case nil:
            EmptyView()
        case .caught?:
            found
                .opacity(seek.gone ? 0 : 1)
                .offset(y: seek.gone && !still ? -HideAndSeek.floatUp : 0)
                .transition(.scale(scale: HideAndSeek.size / HideAndSeek.grown, anchor: corner))
        case .poof?:
            Color.clear
                .frame(width: HideAndSeek.size, height: HideAndSeek.size)
                .overlay {
                    picture("GoatPoof", HideAndSeek.poofSize)
                        .scaleEffect(seek.gone ? HideAndSeek.poofTo : HideAndSeek.poofFrom)
                        .opacity(seek.gone ? 0 : 1)
                }
                .allowsHitTesting(false)
        default:
            let side: CGFloat = seek.spot == .bottomLeading ? -1 : 1          // he dashes off the nearer edge
            Button {
                if let what = seek.tap(still: still) { say(what) }
            } label: {
                picture(seek.peeking ? "GoatPeek" : "GoatHide", HideAndSeek.size)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .rotationEffect(.degrees(seek.tilt))
            .offset(x: seek.stage == .dash && seek.gone ? side * (HideAndSeek.size + D.Space.edge) : 0,
                    y: seek.stage == .floating && seek.gone && !still ? -HideAndSeek.floatUp : 0)
            .opacity(seek.gone ? 0 : 1)
            .accessibilityLabel("小云朵，按一下找都都")
            .accessibilityHint(english ? "Tap to find DouDou" : "按一下找都都")
        }
    }

    private func picture(_ name: String, _ size: CGFloat) -> some View {
        Image(name)
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }

    /// Caught: he pops up with his bubble, toward the middle of the page from whichever corner he was in.
    private var found: some View {
        VStack(spacing: 0) {
            if seek.spot == .top { picture("GoatFound", HideAndSeek.grown) }
            SpeechBubble(tail: seek.spot == .top ? .top : .bottom) {
                VStack(spacing: D.Space.inline) {
                    Text("咩～ 被你找到了！").sized(D.Text.body)
                    EnglishLine(words: "Baa! You found me!", on: english)
                }
            }
            if seek.spot != .top { picture("GoatFound", HideAndSeek.grown) }
        }
        .foregroundStyle(Color.ink)
        .fixedSize()
        .allowsHitTesting(false)
    }
}
