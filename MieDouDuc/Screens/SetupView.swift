import AVFoundation
import SwiftUI
import Translation
import UIKit

/// Everything her iPhone needs, one page at a time, for the person who sets it up. It shows what is ready and what isn't.
struct SetupView: View {
    let done: () -> Void
    @EnvironmentObject private var store: Store
    @EnvironmentObject private var assistant: Assistant
    @Environment(\.scenePhase) private var scenePhase
    @State private var page = 0
    @State private var answers: [Actions.Permission: Actions.Answer] = [:]
    @State private var asking = false
    @State private var languages: TranslationSession.Configuration?
    @State private var translates: Bool?              // nil: not checked yet
    @State private var languagesNote = ""
    @State private var goodVoice = false
    @State private var stops: [BusStop] = []
    @State private var stopsNote = ""
    private let pages = 5

    init(done: @escaping () -> Void) { self.done = done }

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                if page > 0 { Button("Back") { page -= 1 } }
                Spacer()
                Button("Finish later") { finish() }
            }
            .font(.body)
            .tint(Color.ring)
            .frame(minHeight: D.Tap.min)
            HStack(spacing: D.Space.gap) {
                ForEach(0..<pages, id: \.self) { index in
                    Capsule().fill(index <= page ? Color.ring : Color.gold.opacity(0.4)).frame(height: 5)
                }
            }
            .accessibilityHidden(true)
            ScrollView {
                VStack(alignment: .leading, spacing: D.Space.edge) {
                    switch page {
                    case 0: permissionsPage
                    case 1: downloadsPage
                    case 2: languagePage
                    case 3: placesPage
                    default: readyPage
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.vertical, D.Space.section)
            }
            .scrollDismissesKeyboard(.interactively)
            Button { if page == pages - 1 { finish() } else { page += 1 } } label: {
                Text(page == pages - 1 ? "Done. Hand it to her" : "Next")
                    .font(.system(size: 20, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                    .background(Color.jade, in: RoundedRectangle(cornerRadius: D.Radius.box))
            }
            .buttonStyle(.plain)
            .padding(.bottom, D.Space.inset)
        }
        .padding(.horizontal, D.Space.section)
        .foregroundStyle(Color.ink)
        .background(Color.cream.ignoresSafeArea())
        .task { await check() }
        // Back from the iPhone's Settings: look again.
        .onChange(of: scenePhase) { _, phase in if phase == .active { Task { await check() } } }
        .onChange(of: store.mandarin) { _, _ in Task { await check() } }
        .translationTask(languages) { session in
            do {
                try await session.prepareTranslation()
                _ = try await session.translate("Good morning")        // a real try, because "installed" isn't always true
                translates = true
                languagesNote = ""
            } catch {
                translates = false
                languagesNote = "Not ready yet. Check the Wi-Fi and that Apple's Translate app is still on this iPhone, then try again."
            }
        }
    }

    private func finish() {
        store.setupDone = true
        assistant.refreshHome()
        done()
    }

    private func check() async {
        for permission in Actions.Permission.allCases { answers[permission] = await assistant.actions.answer(for: permission) }
        if translates == nil {
            let status = await LanguageAvailability().status(from: Locale.Language(identifier: "en"), to: Locale.Language(identifier: "zh-Hans"))
            translates = status == .installed
        }
        let language = store.mandarin ? "zh-CN" : "zh-HK"
        goodVoice = await Task.detached { Speaker.voices(for: language).contains { $0.quality != .default } }.value
    }

    // MARK: Pieces

    @ViewBuilder private func title(_ words: String, _ more: String) -> some View {
        Text(words).font(.system(size: 28, weight: .bold))
        Text(more).font(.body)
    }

    private func line(_ icon: String, _ name: String, _ detail: String, ready: Bool?, bad: String = "Off") -> some View {
        HStack(spacing: D.Space.inset) {
            Image(systemName: icon).font(.system(size: 18)).foregroundStyle(Color.ring)
                .frame(width: 40, height: 40).background(Color.parchment, in: Circle())
            VStack(alignment: .leading, spacing: D.Space.line) {
                Text(name).font(.body.weight(.semibold))
                Text(detail).font(.subheadline)
            }
            Spacer(minLength: 4)
            if ready == true {
                Image(systemName: "checkmark.circle.fill").font(.system(size: 24)).foregroundStyle(Color.jade).accessibilityLabel("Ready")
            } else if ready == false {
                Text(bad).font(.subheadline.weight(.semibold)).foregroundStyle(Color.ring)
            }
        }
        .frame(minHeight: D.Tap.button)
    }

    private func card<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: D.Space.inline) { content() }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(D.Space.edge)
            .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.gold, lineWidth: 1))
    }

    private func action(_ words: String, _ press: @escaping () -> Void) -> some View {
        Button(action: press) {
            Text(words).font(.body.weight(.semibold)).foregroundStyle(Color.ring)
                .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.ring, lineWidth: 1.5))
                .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(.plain)
    }

    private func openSettings() {
        if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
    }

    // MARK: Pages

    private var refused: Bool { answers.values.contains(.no) }
    private var allAllowed: Bool { Actions.Permission.allCases.allSatisfy { answers[$0] == .yes } }

    @ViewBuilder private var permissionsPage: some View {
        title("Let's set up her iPhone", "Do this on her phone, on Wi-Fi. It takes about five minutes. First, what DouDou may use. Her iPhone asks about each one: choose Allow.")
        card {
            ForEach(Actions.Permission.allCases) { permission in
                let words = permission.words, now = answers[permission]
                line(words.icon, words.name, words.why, ready: now == .yes ? true : now == .no ? false : nil)
            }
        }
        if refused {
            Text("Something is off. Open Settings, turn it on, and come back here.").font(.subheadline)
            action("Open Settings") { openSettings() }
        } else if !allAllowed {
            action(asking ? "Asking…" : "Allow everything") {
                guard !asking else { return }
                asking = true
                Task {
                    for permission in Actions.Permission.allCases where answers[permission] == .notAsked {
                        await assistant.actions.ask(for: permission)
                        answers[permission] = await assistant.actions.answer(for: permission)
                    }
                    asking = false
                }
            }
        }
    }

    @ViewBuilder private var downloadsPage: some View {
        title("Downloads", "These come from Apple and are free. They stay on her iPhone.")
        card {
            line("character.bubble", "Chinese and English", "For menus, labels and speaking English", ready: translates, bad: "Missing")
        }
        if translates != true {
            action("Download languages") {
                languagesNote = "Her iPhone asks to download. This can take a few minutes."
                if languages == nil {
                    languages = .init(source: Locale.Language(identifier: "en"), target: Locale.Language(identifier: "zh-Hans"))
                } else {
                    languages?.invalidate()
                }
            }
            if !languagesNote.isEmpty { Text(languagesNote).font(.subheadline) }
        }
        card {
            line("speaker.wave.2.fill", "A more natural voice", "Optional. He already has a basic one", ready: goodVoice ? true : nil)
            if !goodVoice {
                Text("In the iPhone's Settings: Accessibility > Read & Speak (or Spoken Content) > Voices > Chinese. Pick \(store.mandarin ? "China mainland" : "Hong Kong"), then download one marked Enhanced or Premium. Apps can't do this step for you.").font(.subheadline)
            }
        }
        card {
            line("keyboard", "A Chinese keyboard", "Only if she'd like to type or write by hand", ready: nil)
            Text("In the iPhone's Settings: General > Keyboard > Keyboards > Add New Keyboard > Chinese, Simplified.").font(.subheadline)
        }
    }

    @ViewBuilder private var languagePage: some View {
        title("How he talks to her", "You can change all of this later.")
        card {
            Text("DouDou speaks").font(.body.weight(.semibold))
            Picker("DouDou speaks", selection: $store.mandarin) {
                Text("Cantonese").tag(false)
                Text("Mandarin").tag(true)
            }
            .pickerStyle(.segmented)
            .padding(.bottom, D.Space.inset)
            action("Hear him") { assistant.sayHello() }
        }
        card {
            Text("Text size").font(.body.weight(.semibold))
            Picker("Text size", selection: $store.textSize) {
                Text("Normal").tag(0)
                Text("Large").tag(1)
                Text("Extra large").tag(2)
            }
            .pickerStyle(.segmented)
            Text("今天想让都都做什么呢？")
                .font(.system(size: TextSizes.points(20, store.textSize), weight: .semibold))
                .frame(maxWidth: .infinity, minHeight: D.Tap.row)
        }
        card {
            Text("Temperature").font(.body.weight(.semibold))
            Picker("Temperature", selection: $store.celsius) {
                Text("°F").tag(false)
                Text("°C").tag(true)
            }
            .pickerStyle(.segmented)
        }
    }

    @ViewBuilder private var placesPage: some View {
        title("Her places", "All optional. They stay on this iPhone, and he uses them for the weather, the way home and her bus.")
        card {
            Text("Home address").font(.body.weight(.semibold))
            AddressField(address: $store.homeAddress)
        }
        card {
            Text("Map for directions").font(.body.weight(.semibold))
            Picker("Map for directions", selection: $store.appleMaps) {
                Text("Google Maps").tag(false)
                Text("Apple Maps").tag(true)
            }
            .pickerStyle(.segmented)
            Toggle("Use the Transit app for bus and subway instead", isOn: $store.useTransit)
        }
        card {
            Text("Places she goes").font(.body.weight(.semibold))
            Text("The way she says it: 个女, 阿May, Dr. Chan. People in Contacts with an address already work.").font(.subheadline)
            PlacesList()
        }
        card {
            Text("Her bus stop").font(.body.weight(.semibold))
            TextField("6-digit code on the sign", text: $store.busStop).keyboardType(.numberPad).frame(minHeight: D.Tap.min)
            ForEach(stops) { stop in stopRow(stop) }
            if !stopsNote.isEmpty { Text(stopsNote).font(.subheadline) }
            action("Find stops near here") { Task { await findStops() } }
        }
        card {
            Text("Subway lines she takes").font(.body.weight(.semibold))
            TextField("For example: 7 E", text: $store.subway).textInputAutocapitalization(.characters).autocorrectionDisabled().frame(minHeight: D.Tap.min)
        }
    }

    private func stopRow(_ stop: BusStop) -> some View {
        let lines = Array(Set(stop.buses.map { $0.line })).sorted().joined(separator: ", ")
        return Button { store.busStop = stop.id } label: {
            HStack {
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text(stop.name.capitalized).font(.body)
                    Text((lines.isEmpty ? "No bus right now" : lines) + " · \(stop.walk) min walk").font(.subheadline)
                }
                Spacer(minLength: 4)
                if store.busStop == stop.id { Image(systemName: "checkmark.circle.fill").foregroundStyle(Color.jade) }
            }
            .frame(minHeight: D.Tap.button)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    private func findStops() async {
        stopsNote = "Looking…"
        do {
            guard let found = try await assistant.actions.nearbyStops(line: "") else {
                stopsNote = "Location is off."
                return
            }
            stops = found
            stopsNote = found.isEmpty ? "No stops found around here." : "Pick the one she uses most."
        } catch {
            stopsNote = "Couldn't reach the bus service. Try again later."
        }
    }

    @ViewBuilder private var readyPage: some View {
        title(allAllowed && translates == true ? "She's all set" : "Almost there", allAllowed && translates == true ? "Everything he needs is on this iPhone." : "He works now, but the items in red are missing. Go back to fix them, or do it later in Family settings.")
        card {
            line("checkmark.shield", "Permissions", allAllowed ? "All allowed" : "Some are off", ready: allAllowed, bad: "Missing")
            line("character.bubble", "Translation", "Menus, labels and speaking English", ready: translates == true, bad: "Missing")
            line("house.fill", "Home address", store.homeAddress.isEmpty ? "Not filled in" : store.homeAddress, ready: store.homeAddress.isEmpty ? nil : true)
            line("bus.fill", "Bus stop", store.busReady ? store.busStop : "Not filled in. He shows stops near her instead", ready: store.busReady ? true : nil)
        }
        card {
            Text("Try these with her").font(.body.weight(.semibold))
            Text("今日天气点呀？\n听朝七点叫我起身\n最近嘅油站喺边度？").font(.system(size: 20, weight: .semibold)).lineSpacing(6).padding(.vertical, D.Space.inline)
            Text("Press the red button once to talk, and once more when finished. The gear at the top left opens these settings again.").font(.subheadline)
        }
    }
}
