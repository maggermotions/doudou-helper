import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// The only screen Mom uses, in simplified characters. 都都 the goat waits, listens and answers.
struct HomeView: View {
    @EnvironmentObject var assistant: Assistant
    @EnvironmentObject var store: Store
    @Environment(\.scenePhase) var scenePhase
    @Environment(\.accessibilityReduceMotion) var reduceMotion
    @State var showFamily = false
    @State var showSetup = false
    @State var removing: String?       // the to-do whose bin she pressed
    @State var removingRecipe: String?       // the kept recipe whose ✕ she pressed (its address)
    @State var changing: UUID?         // the alarm she pressed
    @State var dropping = false        // sure about deleting it?
    @State var droppingTask = false    // sure about deleting the to-do that is open?
    @State var addingAlarm = false     // the wheels for a new alarm, opened from the list
    @State var newTime = Date()
    @State var typingAmount = false     // the number pad is up for the currency box
    @State var pageHeight: CGFloat = 400      // how tall his answer is, so the buttons sit right under it
    @State var buttonWidth: CGFloat = 350
    @State var pageRoom: CGFloat = 0          // the height between the title and the talk button, for the home screen
    @State var headHeight: CGFloat = 0
    @State var tilesHeight: CGFloat = 0
    @State var evening = false         // after sunset: the purple sky
    @State var sleepy = false          // 11 PM to 6 AM: 都都 asleep on his cloud, unless a medicine waits
    @State var relaxing = false        // 5 to 11 PM: the straw on his cloud
    @StateObject var seek = HideAndSeek()      // hidden 都都; see HiddenDouDou.swift
    @State var spareRoom: CGFloat = 0          // the empty height under his answer and buttons
    @State var opening = true          // the picture shown for a moment when the app starts
    @ObservedObject var guides = GuideStore.shared      // 做法: Goo Goo's photo guides, over everything

    var waiting: Bool { !assistant.typing && assistant.medScreen == nil && assistant.phase != .listening && assistant.say.isEmpty && assistant.photo == nil && (assistant.phase == .idle || assistant.heard.isEmpty) }          // a photo can be up with nothing said

    /// She is answering his question: the conversation stays on screen while he listens and thinks.
    var chatting: Bool { assistant.followUp && !assistant.typing && !assistant.hearingEnglish && (assistant.phase == .listening || assistant.phase == .thinking) }
    var editing: Bool { assistant.listOpen && assistant.taskForm != nil && assistant.phase != .thinking && assistant.phase != .listening }

    /// Rain or snow, only while the weather is on screen.
    var falling: String {
        let elsewhere = waiting || assistant.typing || assistant.listOpen || assistant.medScreen != nil || assistant.phase == .listening || assistant.phase == .thinking
        return elsewhere ? "" : assistant.weather?.falling ?? ""
    }

    @ViewBuilder var screen: some View {
        if chatting {
            answer
        } else if assistant.phase == .listening {
            listening
        } else if assistant.typing {
            if assistant.say.isEmpty && assistant.turns.isEmpty && assistant.photo == nil { typingTop } else { answer }          // what was on screen stays; the writing bar is at the bottom
        } else if assistant.medScreen != nil && assistant.phase != .thinking {
            MedicineView()
        } else if waiting {
            welcome
        } else if assistant.listOpen && assistant.phase != .thinking {
            if assistant.taskForm != nil { TaskEditor() } else { todoList }
        } else {
            answer
        }
    }

    /// A short answer with buttons: the page is only as tall as the answer, so the buttons sit right under it.
    /// Not on home or while listening: those size their pictures to the room, which would go round in circles.
    var hugAnswer: Bool { !choices.isEmpty && !waiting && (assistant.phase != .listening || chatting) && assistant.tourStep == nil && pageHeight > 0 }          // chatting: he asked, the mic opened, his answer is still on screen

    /// The page hidden 都都 may visit: only Goo Goo's, which have no 都都 on them. nil: any other.
    var seekPage: String? {
        if waiting || assistant.typing || assistant.medScreen != nil || assistant.listOpen || assistant.web != nil || assistant.photo != nil || assistant.interpreted != nil || assistant.wifiStep != nil { return nil }
        if assistant.moon != nil { return "moon" }
        return assistant.pose == "GooGooScrolls" ? "howto" : nil
    }

    /// Nothing is going on: not talking, asking, filling something in, being shown around or asleep.
    var seekCalm: Bool {
        assistant.phase == .idle && assistant.tourStep == nil && !sleepy && !SleepingGoat.asleep() && !opening && scenePhase == .active
            && guides.route == nil && !assistant.cameraOpen && assistant.tool == nil && !showFamily && !showSetup && assistant.messageDraft == nil
            && assistant.alarmAsked == nil && !assistant.timerOpen && !assistant.calculatorOpen && assistant.flight == nil && !typingAmount
            && !assistant.aiNote && !assistant.followUp && !assistant.say.contains("？") && !assistant.say.contains("?")
    }

    /// The empty corners he could use now: beside Goo Goo's title, or above the talk row when that space is free.
    var seekSpots: [HideAndSeek.Spot] {
        guard seekCalm, seekPage != nil else { return [] }
        return [.top] + (roomBelow ? [.bottomLeading, .bottomTrailing] : [])
    }

    var roomBelow: Bool { spareRoom + (hugAnswer ? 0 : max(0, pageRoom - pageHeight)) >= HideAndSeek.size + D.Space.inline }

    var hiddenDouDou: some View {
        HiddenDouDou(seek: seek, english: store.showEnglish) { what in
            guard !store.muted, what != .floating else { return }
            assistant.speak(what == .caught ? spoken("咩～ 揾到我喇！", "咩～ 找到我了！") : "嘻嘻！") { AudioSession.release() }
        }
    }

    var browsing: Bool { assistant.web != nil && assistant.phase != .listening && assistant.phase != .thinking && !assistant.typing }

    var pageArea: some View {
        ScrollViewReader { page in
        ScrollView {
            screen
            .frame(maxWidth: .infinity)
            .padding(.top, D.Space.inline)
            .padding(.bottom, choices.isEmpty ? D.Space.inline : D.Space.gap)
            .padding(.horizontal, D.Space.edge)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { pageHeight = $0 }
        }
        .padding(.horizontal, -D.Space.edge)          // full width, so outlines and glows aren't trimmed at the sides
        .scrollBounceBehavior(.basedOnSize)
        .scrollDismissesKeyboard(.interactively)
        .onScrollPhaseChange { _, now in if now == .interacting { seek.touchedElsewhere() } }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { pageRoom = $0 }
        // The newest answer comes into view; what was said before is just above it.
        .onChange(of: assistant.say) { if !assistant.turns.isEmpty { withAnimation { page.scrollTo("now", anchor: .top) } } }
        // The calculator opens low on the page: bring all of its keys, the bottom row with the minus and the point included, into view.
        .onChange(of: assistant.calculatorOpen) {
            guard assistant.calculatorOpen else { return }
            Task { try? await Task.sleep(for: .seconds(0.4)); withAnimation(.easeInOut(duration: 0.5)) { page.scrollTo("calculator", anchor: .bottom) } }
        }
        // Typing an amount: the table goes to the top, so the rates and 好 sit above the number pad.
        .onChange(of: typingAmount) {
            let anchor: UnitPoint = typingAmount ? .top : .bottom          // after 好: the whole table again, above the talk button
            Task { try? await Task.sleep(for: .seconds(0.4)); withAnimation(.easeInOut(duration: 0.5)) { page.scrollTo("rates", anchor: anchor) } }
        }
        // An amount she said or typed below: the whole table stays in view.
        .onChange(of: assistant.rateAmount) {
            guard !assistant.rateRows.isEmpty else { return }
            Task { try? await Task.sleep(for: .seconds(0.4)); withAnimation(.easeInOut(duration: 0.5)) { page.scrollTo("rates", anchor: .bottom) } }
        }
        // Alarm wheels opened in the list: up to the top, so 设闹钟 and 取消 aren't under the talk button.
        .onChange(of: assistant.taskForm?.id) { droppingTask = false }          // a fresh form never starts on the delete question
        .onChange(of: addingAlarm || changing != nil) {
            guard addingAlarm || changing != nil else { return }
            Task { try? await Task.sleep(for: .seconds(0.4)); withAnimation(.easeInOut(duration: 0.5)) { page.scrollTo("alarmForm", anchor: .top) } }
        }
        // The alarm and timer open low on the page: bring their big button into view.
        // The plane ticket card: its question into view, from the top.
        .onChange(of: assistant.flight) {
            guard assistant.flight != nil else { return }
            Task { try? await Task.sleep(for: .seconds(0.4)); withAnimation(.easeInOut(duration: 0.5)) { page.scrollTo("flight", anchor: .bottom) } }
        }
        .onChange(of: assistant.alarmAsked) {
            guard assistant.alarmAsked != nil else { return }
            Task { try? await Task.sleep(for: .seconds(0.4)); withAnimation(.easeInOut(duration: 0.5)) { page.scrollTo("picker", anchor: .bottom) } }
        }
        .onChange(of: assistant.timerOpen) {
            guard assistant.timerOpen else { return }
            Task { try? await Task.sleep(for: .seconds(0.4)); withAnimation(.easeInOut(duration: 0.5)) { page.scrollTo("picker", anchor: .bottom) } }
        }
        // Back from the typing screen: the guide says where it was.
        .onChange(of: assistant.typing) { if !assistant.typing, assistant.tourStep != nil, assistant.phase == .idle { assistant.sayTourStep() } }
        // The guide moves the page so the thing it is talking about is in view.
        .onChange(of: assistant.tourStep) {
            guard let id = assistant.tourScrollTarget else { return }
            Task { try? await Task.sleep(for: .seconds(0.5)); withAnimation(.easeInOut(duration: 0.6)) { page.scrollTo(id, anchor: .center) } }
        }
        }
    }

    /// What he shows and says, with the answers she can press right under it.
    var middle: some View {
        VStack(spacing: 0) {
            if let web = assistant.web, browsing {
                WebScreen(page: web, english: store.showEnglish)
            } else {
                if let i = assistant.tourStep, Tour.steps.indices.contains(i) {          // the guide stays while she types
                    TourCard(step: Tour.steps[i], index: i, english: store.showEnglish,
                             next: {
                                 if assistant.tourStep == Tour.listStep { assistant.openListForTour() }          // same as pressing the glowing button
                                 else { assistant.nextTourStep() }
                             },
                             skip: { assistant.skipTour() }, again: { assistant.sayTourStep() }, back: { assistant.previousTourStep() }, decline: { assistant.finishTour() })
                        .padding(.bottom, D.Space.inline)
                        .layoutPriority(2)          // the card takes the height its words need first; the page below gives way
                }
                pageArea.frame(maxHeight: hugAnswer ? pageHeight + 1 : .infinity)          // his words and cards scroll here; a short answer takes only its own height, so the buttons sit right under it
                if assistant.aiNote {
                    VStack(spacing: D.Space.line) {
                        Text("AI 正在帮忙。现在请不要说个人或敏感的资料。").sized(D.Text.note, .semibold)          // a warning: note
                        if store.showEnglish { Text("AI is helping now. Please don't share personal or sensitive information.").sized(D.Text.small) }
                    }
                    .foregroundStyle(D.quietInk)
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, D.Space.inline)
                    .accessibilityElement(children: .combine)
                }
            }
            answerButtons                                     // right under his answer; under a long one, right above the red button
            if chatting && !assistant.heard.isEmpty {
                herWords.lineLimit(2).truncationMode(.head).frame(maxWidth: .infinity, alignment: .trailing)          // the newest words stay in view.padding(.top, D.Space.inline)
            }
            Spacer(minLength: 0)          // what's left over goes under the buttons, not between his answer and them
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { spareRoom = $0 }
        }
        .frame(maxHeight: .infinity, alignment: .top)
        .overlay(alignment: seek.spot == .bottomLeading ? .bottomLeading : .bottomTrailing) {
            if seek.spot != .top && roomBelow { hiddenDouDou.padding(.bottom, D.Space.inline) }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { buttonWidth = $0 }
    }

    /// The guide points at the red button while it is the thing to press (also to stop talking), and for the keyboard step until she is listening.
    var talkPointed: Bool {
        let phase = assistant.phase
        switch assistant.tourTarget {
        case .talk?: return phase != .thinking
        case .keyboard?: return false          // the keyboard icon is the thing shown, and it is always beside the red button during this step
        default: return false
        }
    }

    var redButton: some View {
        HStack(spacing: D.Space.gap) {
            TalkBar(phase: assistant.phase, opening: assistant.openingMicrophone, needsTap: assistant.needsTap, english: store.showEnglish, inviting: waiting, translating: assistant.translating, reminding: assistant.reminding, level: assistant.micLevel) { assistant.bigButton() }          // the bars move on both listening screens
                .accessibilityIdentifier("talk")          // for the screen tests (MieDouDucUITests)
                .modifier(TourGlow(on: talkPointed))
            if assistant.medScreen != .edit || assistant.tourTarget == .keyboard {          // the keyboard is always beside the red button while she is talking
                Button { assistant.startTyping() } label: {
                    Image(systemName: "keyboard").sized(D.Icon.regular)
                    .foregroundStyle(Color.jade)
                    .frame(width: D.Tap.keyboard, height: D.Tap.keyboard)
                    .background(Color.white, in: Circle())
                    .overlay(Circle().strokeBorder(Color.jade, lineWidth: 1))          // a control: jade outline, never gold
                    .contentShape(Circle())
                }
                .buttonStyle(.plain)
                .disabled(assistant.phase == .thinking)
                .opacity(assistant.phase == .thinking ? 0.45 : 1)
                .accessibilityLabel("打字")
                .accessibilityIdentifier("keyboard")
                .modifier(TourGlow(on: assistant.tourTarget == .keyboard))
            }
        }
        .padding(.top, D.Space.edge)
        .padding(.bottom, D.Space.inline)
    }

    var body: some View {
        VStack(spacing: 0) {
            titleBar
                .background { if guides.route == nil && !assistant.cameraOpen { TranslationWorker(translator: assistant.translator) } }          // 做法 has its own while it is open, so Apple's download question shows above it
                .fullScreenCover(isPresented: $assistant.cameraOpen) { CameraScreen(assistant: assistant) }
            TimerStrip(english: store.showEnglish)
            if assistant.torchOn {
                Button { assistant.torch(false) } label: {
                    HStack(spacing: D.Space.gap) {
                        Image(systemName: "flashlight.on.fill").sized(D.Icon.regular, .bold)
                        Text("手电筒开着 · 按这里关").sized(D.Text.body, .semibold)
                        if store.showEnglish { Text("Flashlight on, tap to turn off").sized(D.Text.small) }
                    }
                    .foregroundStyle(Color.ink)
                    .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                    .background(D.alert, in: RoundedRectangle(cornerRadius: D.Radius.box))
                }
                .buttonStyle(SoftPress())
                .padding(.top, D.Space.gap)
            }
            middle
            if let offer = assistant.undoOffer {
                UndoBar(offer: offer, english: store.showEnglish) { assistant.undoDelete() }.padding(.bottom, D.Space.gap)
            }
            if editing { taskButtons }
            if assistant.medScreen == .edit && assistant.phase != .listening && assistant.phase != .thinking { saveButton }
            if assistant.typing { TypingView() } else if !editing && !typingAmount { redButton }          // hidden while she types an amount, so it doesn't cover the rates
        }
        .padding(.horizontal, D.Space.edge)
        .background { CloudSky(home: waiting, falling: falling) }
        .overlayPreferenceValue(TourPointKey.self) { TourHand(points: $0) }          // the guide's hand sits above every layer
        .overlay {
            if opening {
                OpeningScreen(english: store.showEnglish)
                    .onTapGesture { opening = false }
                    .transition(.opacity)
            }
        }
        .task {
            if store.waitingDose == nil { try? await Task.sleep(for: .seconds(0.7)) }
            withAnimation(.easeOut(duration: 0.25)) { opening = false }
        }
        // Hidden 都都: a page opens, he may turn up once it is calm, and anything else she does sends him off.
        .onChange(of: seekPage, initial: true) { seek.opened(seekPage) }
        .onChange(of: seekCalm) { if !seekCalm { seek.busy() } }
        .onChange(of: assistant.phase) { _, phase in if phase == .listening || phase == .thinking { seek.leave() } }
        .onChange(of: assistant.typing) { if assistant.typing { seek.leave() } }
        .task(id: "\(seekPage ?? "") \(seekSpots)") {          // a new page asks again, even with the same corners
            try? await Task.sleep(for: .seconds(HideAndSeek.settle))
            if !Task.isCancelled { seek.appear(in: seekSpots, still: reduceMotion) }
        }
        // A tap anywhere else; the pause lets a tap on him count first.
        .simultaneousGesture(TapGesture().onEnded { Task { seek.touchedElsewhere() } }, including: seek.stage == nil ? .subviews : .all)
        // While the home screen is open, its numbers stay fresh.
        .task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(60))
                let down = Sun.isDown(Date())
                if down != evening { withAnimation(.easeInOut(duration: 1.5)) { evening = down } }
                if SleepingGoat.asleep() != sleepy { withAnimation(.easeInOut(duration: 1.5)) { sleepy = SleepingGoat.asleep() } }
                if LivelyGoat.relaxing() != relaxing { withAnimation(.easeInOut(duration: 1.5)) { relaxing = LivelyGoat.relaxing() } }
                if waiting && scenePhase == .active { assistant.refreshHome() }
            }
        }
        // Started from the side button: straight to listening, no picture.
        .onChange(of: assistant.phase) { _, phase in if phase != .idle { opening = false } }
        .foregroundStyle(Color.ink)
        .typesettingLanguage(Locale.Language(identifier: "zh-Hans"))
        .sheet(isPresented: $showFamily) { FamilyView() }
        .background { Color.clear.fullScreenCover(isPresented: $showSetup) { SetupView { showSetup = false; assistant.startTourIfNeeded() } } }
        .background {
            Color.clear.fullScreenCover(item: $assistant.tool) { which in
                switch which {
                case .magnifier: MagnifierScreen { assistant.tool = nil }
                case .qr: QRScreen(close: { assistant.tool = nil }) { words in assistant.scanned(words) }
                case .photos: PhotosScreen { assistant.tool = nil }
                }
            }
        }
        .background {
            Color.clear.fullScreenCover(item: $guides.route) { start in
                GuideHub(guides: guides, start: start) { guides.route = nil }
                    .guideImport(guides, whileOpen: true)
                    .environmentObject(assistant)
                    .environmentObject(store)
                    .environment(\.evening, evening)
                    .environment(\.textSetting, store.textSize)
                    .environment(\.douDouScale, DouDouTextScale.allCases[min(2, max(0, store.textSize))].rawValue)
                    .typesettingLanguage(Locale.Language(identifier: "zh-Hans"))
            }
        }
        .guideImport(guides, whileOpen: false)
        .background {
            Color.clear.sheet(item: $assistant.messageDraft) { draft in
                MessageComposer(draft: draft) { assistant.textFinished($0) }.ignoresSafeArea()
            }
        }
        .environment(\.evening, evening)
        .onAppear {
            evening = Sun.isDown(Date())
            sleepy = SleepingGoat.asleep()
            relaxing = LivelyGoat.relaxing()
            if !store.setupDone { showSetup = true } else { assistant.startTourIfNeeded() }
        }
        .onChange(of: scenePhase, initial: true) { _, phase in
            if phase == .active {
                evening = Sun.isDown(Date())
                sleepy = SleepingGoat.asleep()
                relaxing = LivelyGoat.relaxing()
                assistant.appBecameActive()
            }
            if phase == .background { assistant.appLeft() }
        }
        .onOpenURL { assistant.opened($0) }
    }

    /// His name takes her home too.
    var titleBar: some View {
        Button { if assistant.abilitiesOpen { assistant.goHome() } else { assistant.run("你識做咩", shown: "都都会做什么？") } } label: {          // once: what he can do. Twice: home.
            Text("咩都得")
                .sized(D.Text.title, .heavy)
                .foregroundStyle(evening ? Color.deepRed : Color.ring)          // the bright red is hard to read on purple
                .frame(minHeight: D.Tap.min)          // the whole title is a button: at least 44 tall
                .contentShape(Rectangle())
        }
            .buttonStyle(.plain)
            .accessibilityLabel(assistant.abilitiesOpen ? "咩都得，回到主页" : "咩都得，看都都会做什么")
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .overlay(alignment: .leading) { if !waiting { backButton } }      // Family settings are at the end of the list now
            .overlay(alignment: .trailing) {
                HStack(spacing: 0) {
                    englishButton          // the same place on every screen
                    muteButton
                }
            }
            .padding(.top, D.Space.inline)
    }

    /// Always top right, on every screen. Plain like the others; white on a red circle while he is silent.
    var muteButton: some View {
        Button { assistant.toggleMute() } label: {
            Image(systemName: store.muted ? "speaker.slash.fill" : "speaker.wave.2")
                .sized(D.Icon.regular)
                .foregroundStyle(store.muted ? Color.white : D.quietInk)
                .frame(width: 38, height: 38)
                .background(store.muted ? Color.jade : Color.clear, in: Circle())
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(store.muted ? "都都静音了，按一下让他说话" : "让都都静音")
    }

    /// Always top left, on every screen except home.
    var backButton: some View {
        NavTopBar(onBack: { assistant.goBack() }, backGlow: assistant.tourTarget == .back)
    }

    /// Small and plain: it's for the family, not for her. Jade and underlined while on. The area to press stays big.
    var englishButton: some View {
        Button { store.showEnglish.toggle() } label: {
            Text("EN")
                .sized(D.Text.tab, store.showEnglish ? .semibold : .regular)
                .underline(store.showEnglish)
                .foregroundStyle(store.showEnglish ? Color.jade : D.quietInk)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Show English")
        .accessibilityAddTraits(store.showEnglish ? .isSelected : [])
    }

    /// The small English line shown under the Chinese while EN is on.
    func english(_ words: String) -> some View { EnglishLine(words: words, on: store.showEnglish) }

    /// Always in view while the medicine form is open.
    var saveButton: some View {
        DouDouButton(look: .main, title: "保存", meaning: store.showEnglish ? "Save" : nil) { assistant.saveMedicine() }
        .padding(.top, D.Space.gap)
    }

    func goat(_ picture: String = "GoatOnCloud", height: CGFloat) -> some View {
        Image(picture)
            .resizable()
            .scaledToFit()
            .frame(height: height)
            .accessibilityHidden(true)
    }

}
