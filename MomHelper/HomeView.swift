import SwiftUI
import Translation

extension Color {
    static let cream = Color(red: 1.00, green: 0.98, blue: 0.93)
    static let parchment = Color(red: 1.00, green: 0.94, blue: 0.84)
    static let gold = Color(red: 0.89, green: 0.73, blue: 0.47)
    static let ring = Color(red: 0.78, green: 0.23, blue: 0.20)     // the red of the title and button
    static let deepRed = Color(red: 0.56, green: 0.13, blue: 0.11)  // the button while listening
    static let ink = Color(red: 0.26, green: 0.13, blue: 0.08)
    static let jade = Color(red: 0.02, green: 0.42, blue: 0.36)
}

/// The only screen Mom uses, in simplified characters. 都都 the goat waits, listens and answers.
struct HomeView: View {
    @EnvironmentObject private var assistant: Assistant
    @EnvironmentObject private var store: Store
    @Environment(\.scenePhase) private var scenePhase
    @State private var showFamily = false

    private var waiting: Bool { assistant.say.isEmpty && assistant.phase == .idle }

    var body: some View {
        VStack(spacing: 0) {
            titleBar
            ScrollView {
                Group {
                    if assistant.phase == .listening {
                        listening
                    } else if waiting {
                        welcome
                    } else {
                        answer
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 8)
            }
            .scrollBounceBehavior(.basedOnSize)
            answerButtons
            TalkButton(phase: assistant.phase, needsTap: assistant.needsTap, english: store.showEnglish) { assistant.bigButton() }
                .padding(.top, 14)
                .padding(.bottom, 10)
        }
        .padding(.horizontal, 20)
        .background(Color.cream.ignoresSafeArea())
        .foregroundStyle(Color.ink)
        .typesettingLanguage(Locale.Language(identifier: "zh-Hans"))
        .sheet(isPresented: $showFamily) { FamilyView() }
        .onAppear { if !store.setupDone { showFamily = true } }
        .onChange(of: scenePhase, initial: true) { _, phase in
            if phase == .active { assistant.appBecameActive() }
            if phase == .background { assistant.appLeft() }
        }
        .onOpenURL { assistant.opened($0) }
    }

    private var titleBar: some View {
        Text("咩都得")
            .font(.system(size: 46, weight: .heavy))
            .foregroundStyle(Color.ring)
            .frame(maxWidth: .infinity)
            .overlay(alignment: .trailing) {
                // Press and hold, so she can't land in the settings by accident.
                Image(systemName: "gearshape")
                    .font(.title3)
                    .foregroundStyle(Color.ink.opacity(0.55))
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
                    .onLongPressGesture(minimumDuration: 1) { showFamily = true }
                    .accessibilityLabel("Family settings, press and hold")
            }
            .overlay(alignment: .leading) {
                Button { store.showEnglish.toggle() } label: {
                    Text("EN")
                        .font(.system(size: 18, weight: .bold))
                        .foregroundStyle(store.showEnglish ? Color.white : Color.ink)
                        .frame(width: 56, height: 36)
                        .background(store.showEnglish ? Color.ink : Color.clear, in: Capsule())
                        .overlay(Capsule().stroke(Color.ink.opacity(0.6), lineWidth: 1.5))
                        .frame(minHeight: 44)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Show English")
                .accessibilityAddTraits(store.showEnglish ? .isSelected : [])
            }
            .padding(.top, 4)
    }

    /// The small English line shown under the Chinese while EN is on.
    @ViewBuilder private func english(_ words: String, size: CGFloat = 18) -> some View {
        if store.showEnglish && !words.isEmpty {
            Text(words).font(.system(size: size)).foregroundStyle(Color.ink.opacity(0.8))
        }
    }

    // MARK: Waiting

    private var welcome: some View {
        VStack(spacing: 14) {
            SpeechBubble(tail: .bottom) {
                VStack(spacing: 2) {
                    Text("今天想让都都做什么呢？").font(.system(size: 25, weight: .semibold))
                    english("What can DouDou do for you today?")
                }
            }
            goat(height: store.showEnglish ? 170 : 236)
            VStack(alignment: .leading, spacing: 10) {
                Text("你可以这样说：").font(.system(size: 21, weight: .semibold))
                example("alarm", "明早七点叫我起床", "Wake me at 7 tomorrow")
                example("checklist", "记下买牛奶", "Write down: buy milk")
                example("bus", "坐 bus 去唐人街", "Take the bus to Chinatown")
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(16)
            .background(Color.white.opacity(0.7), in: RoundedRectangle(cornerRadius: 20))
            .overlay(RoundedRectangle(cornerRadius: 20).stroke(Color.gold, lineWidth: 2))
            if !store.recents.isEmpty {
                Button { assistant.run("再嚟一次", shown: "再来一次") } label: {
                    Label("再来一次", systemImage: "arrow.counterclockwise")
                        .font(.system(size: 26, weight: .bold))
                        .frame(maxWidth: .infinity, minHeight: 60)
                        .background(Color.white, in: RoundedRectangle(cornerRadius: 20))
                        .overlay(RoundedRectangle(cornerRadius: 20).stroke(Color.gold, lineWidth: 2.5))
                }
                .buttonStyle(.plain)
                english("Do a recent one again")
            }
            Label("不确定？先问问家人。", systemImage: "checkmark.shield")
                .font(.system(size: 21))
            english("Not sure? Ask family first.")
        }
    }

    private func example(_ icon: String, _ words: String, _ meaning: String) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icon)
                .font(.system(size: 24))
                .foregroundStyle(Color.ring)
                .frame(width: 34)
            VStack(alignment: .leading, spacing: 0) {
                Text(words)
                    .font(.system(size: 26, weight: .semibold))
                    .minimumScaleFactor(0.8)
                    .lineLimit(1)
                english(meaning)
            }
        }
    }

    private func goat(height: CGFloat) -> some View {
        Image("GoatOnCloud")
            .resizable()
            .scaledToFit()
            .frame(height: height)
            .accessibilityHidden(true)
    }

    // MARK: Listening

    private var listening: some View {
        VStack(spacing: 18) {
            SpeechBubble(tail: .bottom) {
                VStack(spacing: 2) {
                    Text(assistant.reminding ? "说完了吗？说完就按一下。" : "都都在听呢！").font(.system(size: 28, weight: .bold))
                    english(assistant.reminding ? "Finished? Tap when you're done." : "DouDou is listening!")
                }
            }
            goat(height: 270)
            if !assistant.heard.isEmpty { herWords }
        }
    }

    // MARK: Answering

    private var answer: some View {
        VStack(alignment: .leading, spacing: 18) {
            if !assistant.heard.isEmpty { herWords }
            HStack(spacing: 12) {
                Image("GoatFace")
                    .resizable()
                    .scaledToFill()
                    .frame(width: 84, height: 84)
                    .clipShape(Circle())
                    .overlay(Circle().stroke(Color.gold, lineWidth: 2))
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 0) {
                    Text("都都").font(.system(size: 24, weight: .bold))
                    english("DouDou")
                }
            }
            if assistant.phase != .thinking {
                SpeechBubble(tail: .top) {
                    VStack(alignment: .leading, spacing: 8) {
                        // The question gets its own line.
                        Text(assistant.say.simplified.replacingOccurrences(of: "，对不对？", with: "。\n对不对？")
                            .replacingOccurrences(of: "，对不对？", with: "。\n对不对？"))
                            .font(.system(size: 32, weight: .bold))
                            .lineSpacing(6)
                        english(assistant.english, size: 21)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
    }

    private var herWords: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(assistant.heard.simplified).font(.system(size: 26))
            if store.showEnglish && assistant.phase != .listening {
                LiveEnglish(chinese: assistant.heard).id(assistant.heard)
            }
        }
            .padding(.horizontal, 18)
            .padding(.vertical, 12)
            .background(Color.parchment, in: RoundedRectangle(cornerRadius: 18))
            .frame(maxWidth: .infinity, alignment: .trailing)
    }

    private var answerButtons: some View {
        let buttons = assistant.phase == .listening ? [] : assistant.buttons
        // Two answers sit side by side; more than two stack up.
        let layout = buttons.count == 2 ? AnyLayout(HStackLayout(spacing: 12)) : AnyLayout(VStackLayout(spacing: 12))
        return layout {
            ForEach(buttons) { button in
                Button { assistant.run(button.text, shown: button.label) } label: {
                    VStack(spacing: 0) {
                        Text(button.label.simplified)
                            .font(.system(size: 28, weight: .bold))
                            .lineLimit(1)
                            .minimumScaleFactor(0.6)
                        english(button.english)
                    }
                        .padding(.vertical, 6)
                        .frame(maxWidth: .infinity, minHeight: 64)
                        .background(Color.white, in: RoundedRectangle(cornerRadius: 20))
                        .overlay(RoundedRectangle(cornerRadius: 20).stroke(Color.gold, lineWidth: 2.5))
                }
                .buttonStyle(.plain)
            }
        }
    }
}

/// Her own words in English, translated on the iPhone by Apple. Shows nothing if that isn't available.
/// The first use asks to download the languages. It needs a real iPhone, not the simulator.
private struct LiveEnglish: View {
    let chinese: String
    @State private var english = ""
    @State private var languages: TranslationSession.Configuration? = .init(
        source: Locale.Language(identifier: Store.shared.mandarin ? "zh-Hans" : "zh-Hant"), target: Locale.Language(identifier: "en"))

    var body: some View {
        Text(english)
            .font(.system(size: 18))
            .foregroundStyle(Color.ink.opacity(0.8))
            .translationTask(languages) { session in
                if let result = try? await session.translate(chinese.replacingOccurrences(of: "都都", with: "DouDou")) { english = result.targetText }
            }
    }
}

/// A cream bubble with a small tail pointing at the goat.
private struct SpeechBubble<Content: View>: View {
    let tail: VerticalEdge
    @ViewBuilder let content: Content

    var body: some View {
        content
            .multilineTextAlignment(.leading)
            .padding(.horizontal, 20)
            .padding(.vertical, 14)
            .background(Color.white, in: BubbleShape(tail: tail))
            .overlay(BubbleShape(tail: tail).stroke(Color.gold, lineWidth: 2))
            .padding(tail == .top ? .top : .bottom, 12)
    }
}

private struct BubbleShape: Shape {
    let tail: VerticalEdge

    func path(in box: CGRect) -> Path {
        let r: CGFloat = 22, up = tail == .top
        let x = up ? box.minX + 42 : box.midX        // middle of the tail
        var p = Path()
        p.move(to: CGPoint(x: box.minX + r, y: box.minY))
        if up {
            p.addLine(to: CGPoint(x: max(x - 12, box.minX + r), y: box.minY))
            p.addLine(to: CGPoint(x: x, y: box.minY - 14))
            p.addLine(to: CGPoint(x: x + 12, y: box.minY))
        }
        p.addArc(tangent1End: CGPoint(x: box.maxX, y: box.minY), tangent2End: CGPoint(x: box.maxX, y: box.maxY), radius: r)
        p.addArc(tangent1End: CGPoint(x: box.maxX, y: box.maxY), tangent2End: CGPoint(x: box.minX, y: box.maxY), radius: r)
        if !up {
            p.addLine(to: CGPoint(x: x + 12, y: box.maxY))
            p.addLine(to: CGPoint(x: x, y: box.maxY + 14))
            p.addLine(to: CGPoint(x: x - 12, y: box.maxY))
        }
        p.addArc(tangent1End: CGPoint(x: box.minX, y: box.maxY), tangent2End: CGPoint(x: box.minX, y: box.minY), radius: r)
        p.addArc(tangent1End: CGPoint(x: box.minX, y: box.minY), tangent2End: CGPoint(x: box.maxX, y: box.minY), radius: r)
        p.closeSubpath()
        return p
    }
}

private struct TalkButton: View {
    let phase: Assistant.Phase
    let needsTap: Bool
    let english: Bool
    let press: () -> Void
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var pulse = false

    private var listening: Bool { phase == .listening }

    var body: some View {
        Button(action: press) {
            HStack(spacing: 16) {
                Image(systemName: listening ? (needsTap ? "stop.fill" : "waveform") : "mic.fill").font(.system(size: 42))
                VStack(spacing: 0) {
                    Text(caption.0).font(.system(size: 34, weight: .heavy))
                    if english { Text(caption.1).font(.system(size: 18, weight: .semibold)) }
                }
            }
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity, minHeight: 104)
            .background(listening ? Color.deepRed : Color.ring, in: Capsule())
            .overlay(Capsule().stroke(Color.gold, lineWidth: 5))
            .scaleEffect(listening && pulse ? 1.03 : 1)
        }
        .buttonStyle(.plain)
        .onChange(of: listening) { _, on in
            guard on, !still else { pulse = false; return }
            withAnimation(.easeInOut(duration: 0.8).repeatForever(autoreverses: true)) { pulse = true }
        }
    }

    private var caption: (String, String) {
        switch phase {
        case .listening: needsTap ? ("说完按一下", "Tap when finished") : ("请说，我在听", "Go ahead, I'm listening")
        case .thinking: ("等一等…", "One moment…")
        case .idle, .speaking: ("按一下，说话", "Tap and speak")
        }
    }
}
