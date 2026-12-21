import SwiftUI
import UIKit

// MARK: - 做法: the list and the reading view (for everyone, in Chinese)

/// The pages inside 做法, after the list.
enum GuidePage: Hashable {
    case read(UUID)
    case edit(UUID)
    case step(UUID, UUID)       // guide, step
    case new
}

/// Everything in 做法, over the home screen: Goo Goo's list first, then a guide, its editor and so on.
/// Opened from the feature list (咕咕教你), by saying 做法, or by saying a guide's trigger word (straight to that guide).
struct GuideHub: View {
    @ObservedObject var guides: GuideStore
    @EnvironmentObject private var assistant: Assistant
    @State private var path: [GuidePage]
    let close: () -> Void

    init(guides: GuideStore, start: GuideRoute, close: @escaping () -> Void) {
        self.guides = guides
        self.close = close
        if case .guide(let id) = start { _path = State(initialValue: [.read(id)]) } else { _path = State(initialValue: []) }
    }

    var body: some View {
        NavigationStack(path: $path) {
            GuideListView(guides: guides, path: $path, close: close)
                .navigationDestination(for: GuidePage.self) { page in
                    switch page {
                    case .read(let id): GuideReaderView(guides: guides, id: id, path: $path)
                    case .edit(let id): GuideEditView(guides: guides, id: id, path: $path)
                    case .step(let id, let step): GuideStepEditView(guides: guides, guideID: id, stepID: step, path: $path)
                    case .new: NewGuideView(guides: guides, path: $path)
                    }
                }
        }
        .tint(Color.jade)
        .background { TranslationWorker(translator: assistant.translator) }          // Apple's translation needs a view above the 做法 screens
    }
}

/// Goo Goo's How To (mockup AJ): every guide, newest first. A row opens the guide; editing is behind the pencil there.
struct GuideListView: View {
    @ObservedObject var guides: GuideStore
    @Binding var path: [GuidePage]
    let close: () -> Void
    @EnvironmentObject private var store: Store
    @Environment(\.evening) private var evening

    var body: some View {
        VStack(spacing: 0) {
            GuideTopBar(title: "咕咕教你", back: close)
            ScrollView {
                VStack(spacing: D.Space.gap) {
                    VStack(spacing: D.Space.inline) {
                        Image(evening ? "GooGooNight" : "GooGooReading").resizable().scaledToFit().frame(height: 156).accessibilityHidden(true)          // Goo Goo with the scrolls, as on 咕咕教你's answer page
                        if store.showEnglish { Text("Goo Goo's How To").sized(D.Text.small).foregroundStyle(D.quietInk) }
                    }
                    ListCard {
                        let all = guides.sorted
                        ForEach(all) { guide in
                            ListRow(glyph: .system("list.number"), title: guide.title, subtitle: subtitle(guide), titleFontSize: 20, showChevron: true,
                                    showDivider: guide.id != all.last?.id, onTap: { path.append(.read(guide.id)) },
                                    spokenLabel: guide.title + (guide.isNew ? "，新" : "") + "，" + subtitle(guide)) {
                                if guide.isNew { NewTag() }
                            }
                        }
                    }
                    DouDouButton(variant: .soft, title: "新做法", glyph: .system("plus"), meaning: store.showEnglish ? "New guide" : nil, fillsWidth: false) {
                        path.append(.new)
                    }
                    .accessibilityIdentifier("guideNew")
                }
                .padding(.horizontal, D.Space.edge)
                .padding(.vertical, D.Space.gap)
            }
            DouDouButton(variant: .solid, title: "完成", meaning: store.showEnglish ? "Done" : nil, minHeight: D.Tap.button, action: close)
                .padding(.horizontal, D.Space.edge)
                .padding(.bottom, D.Space.gap)
        }
        .background(GuideBackground())
        .toolbar(.hidden, for: .navigationBar)
    }

    private func subtitle(_ guide: Guide) -> String {
        let count = "\(guide.visibleSteps.count) 步"
        let name = guide.name.trimmingCharacters(in: .whitespaces)
        return name.isEmpty || name == guide.title ? count : count + " · " + name
    }
}

/// The small 新 on a guide that just arrived from another phone.
struct NewTag: View {
    var body: some View {
        Text("新").sized(D.Text.small, .bold).foregroundStyle(Color.jadeInk)
            .padding(.horizontal, 6).padding(.vertical, 1)
            .background(Color.celadon, in: RoundedRectangle(cornerRadius: 4))
            .accessibilityHidden(true)
    }
}

// MARK: - Reading a guide

/// One guide, for Mom (mockups H, N, O–R, Y, Z, AF). 逐步: one step at a time with 读给我听 and 下一步. 看全部: every step in one
/// scroll; tapping a step reads just that step. Chinese only; hidden steps are left out and not counted. The pencil opens edit mode.
struct GuideReaderView: View {
    @ObservedObject var guides: GuideStore
    let id: UUID
    @Binding var path: [GuidePage]
    @EnvironmentObject private var assistant: Assistant
    @EnvironmentObject private var store: Store
    @Environment(\.evening) private var evening
    @State private var page = 0
    @State private var photo = 0
    @State private var all = false
    @State private var reading: UUID?        // the step being read aloud

    var body: some View {
        let guide = guides.guide(id)
        let steps = guide?.visibleSteps ?? []
        VStack(spacing: 0) {
            GuideTopBar(title: guide?.title ?? "咕咕教你", back: back) {
                GuideIconButton(icon: "pencil", label: "修改这个做法 Edit") {
                    stopReading()
                    path.append(.edit(id))
                }
                .accessibilityIdentifier("guideEdit")
            }
            if steps.isEmpty {
                empty
            } else {
                GuideModeSwitch(all: Binding(get: { all }, set: { stopReading(); all = $0 }), english: store.showEnglish)
                    .padding(.horizontal, D.Space.edge)
                .padding(.bottom, D.Space.gap)
                if all { everyStep(steps) } else { oneStep(steps) }
            }
        }
        .background(GuideBackground())
        .toolbar(.hidden, for: .navigationBar)
        .onAppear {
            guides.markSeen(id)
            page = min(page, max(0, steps.count - 1))
        }
        .onDisappear { stopReading() }
    }

    // 逐步
    @ViewBuilder private func oneStep(_ steps: [GuideStep]) -> some View {
        let i = min(page, steps.count - 1)
        let step = steps[i]
        let last = i == steps.count - 1
        ScrollView {
            VStack(spacing: D.Space.gap) {
                if !step.photos.isEmpty {
                    PhotoCarousel(photos: step.photos, index: $photo).id(step.id)
                }
                // Goo Goo teaching: her picture and a speech bubble with the step, like 咕咕教你's answer page.
                HStack(alignment: .center, spacing: D.Space.section) {
                    Image(evening ? "GooGooNight" : "GooGooReading").resizable().scaledToFit().frame(height: 110).accessibilityHidden(true)
                    SpeechBubble(tail: nil) {
                        Text(step.zh.isEmpty ? step.en : step.zh).sized(D.Text.body, .bold).foregroundStyle(Color.ink)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
                    .contentShape(Rectangle())
                    .gesture(DragGesture(minimumDistance: 30).onEnded { drag in
                        guard abs(drag.translation.width) > abs(drag.translation.height) * 2 else { return }
                        if drag.translation.width < -40 { go(to: i + 1, of: steps.count) } else if drag.translation.width > 40 { go(to: i - 1, of: steps.count) }
                    })
                if step.opensSettings == true {
                    DouDouButton(variant: .soft, title: "Open Settings", glyph: .system("gearshape.fill"), minHeight: D.Tap.button) {
                        stopReading()
                        guides.route = nil
                        assistant.run("開wifi設定", shown: "Open Settings")
                    }
                }
                Text("第 \(i + 1) 步，共 \(steps.count) 步").sized(D.Text.small).foregroundStyle(D.quietInk)
            }
            .padding(.horizontal, D.Space.edge)
        }
        HStack(spacing: D.Space.gap) {
            DouDouButton(variant: .plain, title: "上一步", glyph: .system("chevron.left"), minHeight: D.Tap.button) { go(to: i - 1, of: steps.count) }
                .disabled(i == 0)
                .opacity(i == 0 ? D.disabled : 1)          // stays in its place on the first step
            DouDouButton(variant: .plain, title: reading == step.id ? "正在读…" : "读给我听", glyph: .system("speaker.wave.2.fill"), minHeight: D.Tap.button) {
                read(step)
            }
            DouDouButton(variant: .solid, title: last ? "完成" : "下一步", glyph: last ? .system("checkmark") : .system("chevron.right"), minHeight: D.Tap.button) {
                if last { back() } else { go(to: i + 1, of: steps.count) }
            }
            .accessibilityIdentifier("guideNext")
        }
        .padding(.horizontal, D.Space.edge)
        .padding(.vertical, D.Space.gap)
    }

    // 看全部
    private func everyStep(_ steps: [GuideStep]) -> some View {
        ScrollView {
            VStack(spacing: D.Space.gap) {
                ForEach(Array(steps.enumerated()), id: \.element.id) { i, step in
                    GuideStepCard(number: i + 1, step: step, reading: reading == step.id) { read(step) }
                }
            }
            .padding(.horizontal, D.Space.edge)
            .padding(.bottom, D.Space.edge)
        }
    }

    // Every step hidden (AF)
    private var empty: some View {
        VStack(spacing: D.Space.gap) {
            Spacer()
            Image("GoatLost").resizable().scaledToFit().frame(height: 120).accessibilityHidden(true)
            Text("这个做法暂时没有步骤").sized(D.Text.body, .bold).multilineTextAlignment(.center)
            if store.showEnglish { Text("This guide has no visible steps.").sized(D.Text.small).foregroundStyle(D.quietInk) }
            Spacer()
            DouDouButton(variant: .plain, title: "返回", glyph: .system("chevron.left"), minHeight: D.Tap.button, action: back)
        }
        .padding(D.Space.edge)
    }

    private func go(to next: Int, of count: Int) {
        guard (0..<count).contains(next) else { return }
        stopReading()
        withAnimation(.easeInOut(duration: 0.2)) {
            page = next
            photo = 0
        }
    }

    /// The exact Chinese line, in the settings language (Cantonese unless Mandarin is set). Never a summary.
    private func read(_ step: GuideStep) {
        if reading == step.id { stopReading(); return }
        let words = step.zh.isEmpty ? step.en : step.zh
        reading = step.id
        assistant.speak(words, evenIfMuted: true, inEnglish: step.zh.isEmpty) {
            if reading == step.id { reading = nil }
            AudioSession.release()
        }
    }

    private func stopReading() {
        guard reading != nil else { return }
        reading = nil
        assistant.hush()
    }

    private func back() {
        stopReading()
        if path.isEmpty { guides.route = nil } else { path.removeLast() }
    }
}

/// One step in 看全部: its photos, its number and words. Tapping the words reads that step only.
struct GuideStepCard: View {
    let number: Int
    let step: GuideStep
    let reading: Bool
    let read: () -> Void
    @State private var photo = 0

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            if !step.photos.isEmpty { PhotoCarousel(photos: step.photos, index: $photo) }
            Button(action: read) {
                HStack(alignment: .firstTextBaseline, spacing: D.Space.gap) {
                    Text("\(number)").sized(D.Text.body, .bold).foregroundStyle(Color.ink)
                    VStack(alignment: .leading, spacing: D.Space.line) {
                        Text(step.zh.isEmpty ? step.en : step.zh).sized(D.Text.body, .bold).foregroundStyle(Color.ink).multilineTextAlignment(.leading)
                        if reading { Text("正在读…").sized(D.Text.small, .semibold).foregroundStyle(Color.jade) }
                    }
                    Spacer(minLength: 0)
                    Image(systemName: reading ? "speaker.wave.2.fill" : "speaker.wave.2").sized(D.Text.note).foregroundStyle(Color.jade)
                }
                .frame(maxWidth: .infinity, minHeight: D.Tap.min, alignment: .leading)
                .contentShape(Rectangle())
            }
            .buttonStyle(SoftPress())
            .accessibilityLabel("第 \(number) 步：" + (step.zh.isEmpty ? step.en : step.zh))
            .accessibilityHint("读给我听")
        }
        .padding(D.Space.inset)
        .card()
    }
}

// MARK: - A guide sent from another phone

/// Mockups AA (add it?) and AB (could not open). A guide that was sent before is replaced without this screen.
struct GuideImportView: View {
    let incoming: IncomingGuide
    let answer: (Bool) -> Void
    @EnvironmentObject private var store: Store

    var body: some View {
        VStack(spacing: D.Space.gap) {
            GuideTopBar(title: "收到做法", backTitle: "取消") { answer(false) }
            switch incoming {
            case .ready(let guide, let photos):
                ScrollView {
                    VStack(alignment: .leading, spacing: D.Space.gap) {
                        VStack(alignment: .leading, spacing: D.Space.line) {
                            Text(guide.title).sized(D.Text.talk, .heavy)
                            Text("\(guide.visibleSteps.count) 步 · 相片 \(guide.photoCount) 张").sized(D.Text.note).foregroundStyle(D.quietInk)
                            if store.showEnglish { Text("Guide: \(guide.name) · \(guide.visibleSteps.count) steps").sized(D.Text.small).foregroundStyle(D.quietInk) }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(D.Space.inset)
                        .card()
                        if let cover = guide.cover, let data = photos[cover.file], let image = UIImage(data: data) {
                            Image(uiImage: image).resizable().scaledToFit()
                                .frame(maxWidth: .infinity)
                                .background(Color.white)
                                .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
                                .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)
                                .accessibilityHidden(true)
                        }
                        GuideWords(words: "加入这个做法，啱唔啱？")
                    }
                    .padding(.horizontal, D.Space.edge)
                }
                HStack(spacing: D.Space.gap) {
                    DouDouButton(variant: .plain, title: "唔要", minHeight: D.Tap.button) { answer(false) }
                    DouDouButton(variant: .solid, title: "啱，加入", minHeight: D.Tap.button) { answer(true) }
                }
                .padding(.horizontal, D.Space.edge)
                .padding(.bottom, D.Space.gap)
            case .refused:
                Spacer()
                Image("GoatLost").resizable().scaledToFit().frame(height: 120).accessibilityHidden(true)
                Text("这个文件打不开").sized(D.Text.body, .bold)
                Text(store.showEnglish ? "This file could not be opened. Ask for it to be sent again." : "请家人再发一次。").sized(D.Text.small).foregroundStyle(D.quietInk)
                    .multilineTextAlignment(.center)
                Spacer()
                DouDouButton(variant: .solid, title: "好", minHeight: D.Tap.button) { answer(false) }
                    .padding(.horizontal, D.Space.edge)
                    .padding(.bottom, D.Space.gap)
            }
        }
        .background(GuideBackground())
    }
}

extension View {
    /// Shows a guide that arrived from another phone (AA, AB). Attached twice: on the home screen while 做法 is closed,
    /// and inside 做法 while it is open, because only the top screen can show a sheet.
    func guideImport(_ guides: GuideStore, whileOpen: Bool) -> some View {
        modifier(GuideImportSheet(guides: guides, whileOpen: whileOpen))
    }
}

private struct GuideImportSheet: ViewModifier {
    @ObservedObject var guides: GuideStore
    let whileOpen: Bool

    func body(content: Content) -> some View {
        content.sheet(item: Binding(get: { (guides.route != nil) == whileOpen ? guides.incoming : nil }, set: { guides.incoming = $0 })) { incoming in
            GuideImportView(incoming: incoming) { yes in
                if yes, case .ready(let guide, let photos) = incoming {
                    guides.add(guide, photos: photos)
                    // The list, with its 新 tag, once this sheet has gone (one screen can only show one thing at a time).
                    if guides.route == nil { DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { guides.route = .list } }
                }
                guides.incoming = nil
            }
            .environmentObject(Store.shared)
            .interactiveDismissDisabled()
        }
    }
}

/// 逐步 / 看全部: one two-part switch, like the iPhone's segmented control. One outline and one corner shape; the chosen half is
/// solid jade with white words, the other white. Each half is at least the 48 pt tap size.
struct GuideModeSwitch: View {
    @Binding var all: Bool
    var english = false

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: D.Radius.box)
        HStack(spacing: 0) {
            half("逐步", "Step by step", chosen: !all) { all = false }
            Rectangle().fill(Color.jadeEdge).frame(width: 1)
            half("看全部", "See all", chosen: all) { all = true }
        }
        .fixedSize(horizontal: false, vertical: true)
        .background(Color.white)
        .clipShape(shape)
        .overlay(shape.strokeBorder(Color.jadeEdge, lineWidth: 1))
    }

    private func half(_ title: String, _ meaning: String, chosen: Bool, pick: @escaping () -> Void) -> some View {
        Button(action: pick) {
            VStack(spacing: 0) {
                Text(title).sized(D.Text.note, chosen ? .bold : .semibold)
                if english { Text(meaning).sized(D.Text.small) }
            }
            .foregroundStyle(chosen ? Color.white : Color.ink)
            .frame(maxWidth: .infinity, minHeight: D.Tap.min)
            .background(chosen ? Color.jade : Color.clear)
            .contentShape(Rectangle())
        }
        .buttonStyle(DouDouRowPressStyle())          // pressed: the whole half fills, clipped by the switch's corners
        .accessibilityAddTraits(chosen ? .isSelected : [])
    }
}
