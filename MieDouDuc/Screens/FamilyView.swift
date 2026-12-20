import AVFoundation
import SwiftUI
import Translation
import UIKit

/// Settings for you, in English. Mom never needs this screen.
struct FamilyView: View {
    @EnvironmentObject private var store: Store
    @EnvironmentObject private var assistant: Assistant
    @Environment(\.dismiss) private var dismiss
    @State private var refused: [String]?
    @State private var typed = ""
    @State private var busResult = ""
    @State private var tripResult = ""
    @State private var voices: [VoiceChoice] = []
    @State private var languages: TranslationSession.Configuration?
    @State private var languagesResult = ""
    @State private var setup = false
    @State private var microphone = ""
    @State private var askSmart = false
    @State private var smartResult = ""
    @State private var howToNote = ""

    private var samples: [(String, String)] { store.mandarin ? [
        ("明早七点叫我起床", "Wake me at 7 tomorrow"),
        ("每天早上八点和晚上八点提醒我吃药", "Medicine at 8 AM and 8 PM every day"),
        ("十分钟后叫我", "Ten-minute timer"),
        ("把七点的闹钟改成八点", "Move the 7:00 alarm to 8:00"),
        ("我有什么闹钟", "What alarms do I have?"),
        ("记下买牛奶", "Write down: buy milk"),
        ("坐车去唐人街", "Transit to Chinatown"),
        ("怎么做蒸水蛋", "How do I make steamed egg?")
    ] : [
        ("听朝七点叫我起身", "Wake me at 7 tomorrow"),
        ("每日朝早八点同夜晚八点提我食药", "Medicine at 8 AM and 8 PM every day"),
        ("十分钟后叫我", "Ten-minute timer"),
        ("将七点嘅闹钟改做八点", "Move the 7:00 alarm to 8:00"),
        ("我有咩闹钟", "What alarms do I have?"),
        ("记低买牛奶", "Write down: buy milk"),
        ("搭车去唐人街", "Transit to Chinatown"),
        ("点样整蒸水蛋", "How do I make steamed egg?")
    ] }

    var body: some View {
        NavigationStack {
            Form {
                if store.damaged {
                    Section("Please check") {
                        Text("After an update, some saved alarms or medicines couldn't be read. Check her medicine list and alarms, and add what's missing.").foregroundStyle(Color.ring)
                        Button("I've checked them") { store.damaged = false }
                    }
                }
                Section {
                    Button("Run the guided setup again") { setup = true }
                } footer: {
                    Text("Checks permissions and downloads, then her address, bus stop and voice.")
                }
                Section {
                    Toggle("Smarter understanding", isOn: Binding(get: { store.smart }, set: { on in if on { askSmart = true } else { store.smart = false } }))
                    if store.smart {
                        Button("Test it") {
                            smartResult = "Asking…"
                            Task {
                                do {
                                    let plain = try await assistant.actions.understand(["we are nearly finished with the eggs"])
                                    smartResult = plain.map { "✓ Working. It turned \"we are nearly finished with the eggs\" into: \($0)" } ?? "△ Connected, but it didn't understand the test sentence."
                                } catch ActionProblem.server(let words) {
                                    smartResult = "✗ " + words
                                } catch {
                                    smartResult = "✗ " + error.localizedDescription
                                }
                            }
                        }
                        if !smartResult.isEmpty { Text(smartResult).font(.footnote) }
                    }
                    // Every time the AI was asked, so the family can see it. Kept 30 days.
                    if !store.aiUses.isEmpty {
                        DisclosureGroup("AI was used \(store.aiUses.count) time\(store.aiUses.count == 1 ? "" : "s")") {
                            ForEach(store.aiUses) { use in
                                VStack(alignment: .leading, spacing: D.Space.line) {
                                    Text(use.date.formatted(date: .abbreviated, time: .shortened)).foregroundStyle(.secondary)
                                    Text("She said: " + use.heard)
                                    Text("AI suggested: " + use.suggested)
                                    Text(use.used ? "DouDou asked her if this was right." : "DouDou still didn't understand.").foregroundStyle(.secondary)
                                }
                                .font(.footnote)
                            }
                        }
                        .font(.footnote)
                    }
                } footer: {
                    VStack(alignment: .leading, spacing: D.Space.gap) {
                        Text("When DouDou doesn't understand a sentence, it is sent to Google's free Gemini AI, and he asks her if he got it right. Off unless you turn it on.")
                        Text("⚠️ This is the free version. Google can keep those sentences, use them to improve its products, and people may read them. Don't use it for anything personal.").bold()
                        Text("He never sends anything about health, medicine, money or passwords, or photos, her address or recordings of her voice. Let her know this is on.")
                    }
                }
                .alert("Send some sentences to Google?", isPresented: $askSmart) {
                    Button("Turn on") { store.smart = true }
                    Button("Cancel", role: .cancel) {}
                } message: {
                    Text("Only sentences DouDou doesn't understand. With the free version, Google can keep them, use them to improve its products, and people may read them.")
                }
                Section {
                    Button("Test the microphone") {
                        microphone = "Say something for three seconds…"
                        Task { microphone = await assistant.testMicrophone() }
                    }
                    if !microphone.isEmpty { Text(microphone).font(.footnote) }
                } footer: {
                    Text("If he can't hear her, this says whether it's a setting or something else using the microphone.")
                }
                Section {
                    Button("Show the first-time guide again") {
                        store.tourDone = false
                        dismiss()
                        assistant.startTourSoon()
                    }
                } header: {
                    Text("First-time guide")
                } footer: {
                    Text("DouDou introduces himself and walks her through the red button, the weather, the list of what he can do, and what to do when he mishears. It starts by itself the first time she uses the app.")
                }
                Section("1. Permissions") {
                    Button("Allow everything the app needs") {
                        Task { refused = await assistant.actions.askForPermissions() }
                    }
                    if let refused {
                        Text(refused.isEmpty ? "All set." : "Not allowed: \(refused.joined(separator: ", ")). Turn on in the iPhone's Settings > Apps > 咩都得.")
                            .foregroundStyle(refused.isEmpty ? Color.jade : Color.ring)
                    }
                }
                Section {
                    Picker("DouDou speaks", selection: $store.mandarin) {
                        Text("Cantonese").tag(false)
                        Text("Mandarin").tag(true)
                    }
                    Picker("English", selection: $store.britishEnglish) {
                        Text("US").tag(false)
                        Text("UK").tag(true)
                    }
                    Picker("Temperature", selection: $store.celsius) {
                        Text("°F").tag(false)
                        Text("°C").tag(true)
                    }
                    Toggle("Mute his voice", isOn: $store.muted)
                } header: {
                    Text("2. Language")
                } footer: {
                    Text("DouDou understands Cantonese and Mandarin, mixed or not. Choose the one she uses most: he answers in it and listens for it first. English: wording and dates when EN is on (12/20 or 20/12).")
                }
                VoiceSection(voices: voices)
                Section {
                    Picker("Text size", selection: $store.textSize) {
                        Text("Normal").tag(0)
                        Text("Large").tag(1)
                        Text("Extra large").tag(2)
                    }
                    .pickerStyle(.segmented)
                    Text("今天想让都都做什么呢？").font(.system(size: TextSizes.points(20, store.textSize), weight: .semibold))
                } header: {
                    Text("Text size")
                } footer: {
                    Text("For her screens. She can also say 字大啲 or 字细啲.")
                }
                Section {
                    Button("Download Chinese and English") {
                        languagesResult = "Checking…"
                        if languages == nil {
                            languages = .init(source: Locale.Language(identifier: "en"), target: Locale.Language(identifier: "zh-Hans"))
                        } else {
                            languages?.invalidate()
                        }
                    }
                    if !languagesResult.isEmpty { Text(languagesResult).font(.footnote) }
                } header: {
                    Text("Translation")
                } footer: {
                    Text("Needed once, for photos of menus and labels and for saying things in English. Translation is done by Apple on this iPhone, and the pictures aren't kept.")
                }
                Section {
                    AddressField(address: $store.homeAddress)
                } header: {
                    Text("3. Her home address")
                } footer: {
                    Text("Used for the way home and for the weather on her home screen. Weather data by Open-Meteo.com.")
                }
                Section {
                    PlacesList()
                } header: {
                    Text("Her people and places")
                } footer: {
                    Text("Name them the way she says it: 妈妈, 个女, Dr. Chan. Then \"去个女屋企\" works even if the address isn't in Contacts. Addresses in Contacts work too, if he may see them. For Gmail contacts, add the Google account in iPhone Settings > Apps > Contacts > Contacts Accounts and turn Contacts on.")
                }
                Section {
                    Picker("Map for directions", selection: $store.appleMaps) {
                        Text("Google Maps").tag(false)
                        Text("Apple Maps").tag(true)
                    }
                    Toggle("Use the Transit app for bus and subway instead", isOn: $store.useTransit)
                    Toggle("DouDou says the way aloud (bus, subway, walking)", isOn: $store.sayTrips)
                    Button("Test trips") { Task { await testTrips() } }.disabled(!store.busServerReady || !store.sayTrips)
                    if !tripResult.isEmpty { Text(tripResult).font(.footnote) }
                } header: {
                    Text("Maps")
                } footer: {
                    Text("With trips aloud on, he plans bus and subway trips himself and says them step by step. That needs a free Transit key in Cloudflare, as a secret named TRANSIT_KEY. Only where she is and where she's going, as two spots on the map, are sent to Transit. Without the key, the map opens.\n\nIf she says the name of a map, he uses that one. All directions open in the map above, unless you turn on Transit for bus and subway.")
                }
                Section {
                    TextField("Lines, like 7 E", text: $store.subway)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled()
                } header: {
                    Text("Her subway lines")
                } footer: {
                    Text("The lines he checks when she asks 地铁有没有事. He doesn't bring them up when she asks for directions: the map shows delays on the route itself.")
                }
                Section {
                    TextField("Stop code, like 308209", text: $store.busStop).keyboardType(.numberPad)
                    TextField("Server address", text: $store.busServer)
                        .keyboardType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    Button("Test") { Task { await testBus() } }.disabled(!store.busReady)
                    if !busResult.isEmpty { Text(busResult).font(.footnote) }
                } header: {
                    Text("Her bus stop and trips")
                } footer: {
                    Text("The 6-digit code is on the bus stop sign. The server address ends in workers.dev. Leave these empty and the Bus button opens Google Maps instead.")
                }
                Section {
                    ForEach($store.howTos) { $item in
                        NavigationLink(item.title.isEmpty ? "New instructions" : item.title) { HowToEditor(item: $item) }
                    }
                    .onDelete { store.howTos.remove(atOffsets: $0) }
                    Button("Add instructions") { store.howTos.append(HowTo()) }
                } header: {
                    Text("4. Your how-tos")
                } footer: {
                    Text("Read aloud one step at a time. If she asks about something not listed here, the app searches YouTube.")
                }
                Section {
                    ForEach(store.sharedHowTos) { item in
                        VStack(alignment: .leading, spacing: D.Space.line) {
                            Text(item.title)
                            Text("\(item.stepList.count) steps").font(.footnote).foregroundStyle(.secondary)
                        }
                    }
                    Button("Make the list in Reminders") {
                        Task {
                            do {
                                try await assistant.actions.makeHowToList()
                                howToNote = await assistant.loadHowTos()
                            } catch {
                                howToNote = "Couldn't make it. Check that Reminders is allowed."
                            }
                        }
                    }
                    Button("Refresh") { Task { howToNote = await assistant.loadHowTos() } }
                    if !howToNote.isEmpty { Text(howToNote).font(.footnote) }
                } header: {
                    Text("How-tos from a shared Reminders list")
                } footer: {
                    Text("Write them on your own phone, in the Reminders list \"DouDou How-tos\". Title: what it is, then / and other names for it. Notes: one step per line. English is fine, he translates it. New ones arrive when she opens the app.")
                }
                Section {
                    Picker("When she has finished talking", selection: $store.tapToFinish) {
                        Text("She taps to finish").tag(true)
                        Text("Stops by itself after a short quiet").tag(false)
                    }
                    .pickerStyle(.inline)
                    if !store.tapToFinish {
                        Picker("Quiet before he answers", selection: $store.quietSeconds) {
                            Text("2 sec").tag(2.0)
                            Text("3 sec").tag(3.0)
                            Text("5 sec").tag(5.0)
                        }
                        .pickerStyle(.segmented)
                    }
                    Picker("Or she can end with a word", selection: $store.closing) {
                        Text("thank you · 謝謝 · 多謝 · 唔該 · 係咁  (any of these)").tag("thanks")
                        Text("No word").tag("")
                    }
                } header: {
                    Text("5. Listening")
                } footer: {
                    Text("The word counts only at the very end: \"聽朝七點叫我起身，多謝\". If she forgets to tap, DouDou reminds her after 5 quiet seconds and goes ahead 5 seconds later. Answers to quick questions, like yes or no, always stop by themselves.")
                }
                Section {
                    Toggle("Use Apple's Clock app", isOn: $store.useClockApp)
                } header: {
                    Text("6. Alarms")
                } footer: {
                    Text("Best left off: the app sets its own full-screen alarms and can change or cancel them by voice. On: one-time alarms in the next 24 hours go to the Clock app instead. Needs the \"Mom Alarm\" shortcut from the README, and she must change or cancel those in Clock.")
                }
                Section {
                    TextField(store.mandarin ? "Type in Mandarin" : "Type in Cantonese", text: $typed).onSubmit { send(typed) }
                    ForEach(samples, id: \.0) { sample in
                        Button { send(sample.0) } label: {
                            VStack(alignment: .leading) {
                                Text(sample.0).foregroundStyle(Color.ink)
                                Text(sample.1).font(.footnote).foregroundStyle(.secondary)
                            }
                        }
                    }
                    if !assistant.english.isEmpty {
                        Text("Last reply: \(assistant.english)").font(.footnote)
                    }
                } header: {
                    Text("Try a sentence without speaking")
                } footer: {
                    Text("These really run: alarms are set and reminders are saved.")
                }
                Section {
                    ForEach(store.missed) { item in
                        VStack(alignment: .leading, spacing: D.Space.line) {
                            Text(item.heard.simplified)
                            if !item.otherLanguage.isEmpty {
                                Text("Second try: \(item.otherLanguage.simplified)").font(.footnote)
                            }
                            if let did = item.did { Text("Wrong: \(did)").font(.footnote).foregroundStyle(Color.ring) }
                            Text(item.date, format: .dateTime.month().day().hour().minute())
                                .font(.footnote).foregroundStyle(.secondary)
                        }
                    }
                    .onDelete { store.missed.remove(atOffsets: $0) }
                    if store.missed.isEmpty {
                        Text("Nothing yet.").foregroundStyle(.secondary)
                    } else {
                        ShareLink("Send this list", item: missedList)
                        Button("Delete this list", role: .destructive) { store.missed = [] }
                    }
                } header: {
                    Text("7. Things DouDou got wrong")
                } footer: {
                    Text("What he didn't understand, and answers marked \"Not what I meant\" (shown while EN is on). Kept on this iPhone and cleared after 30 days. Let her know this list is here.")
                }
                Section {
                    Button("Clear the last things DouDou did", role: .destructive) {
                        store.recents = []
                        store.done = []
                    }
                    .disabled(store.recents.isEmpty && store.done.isEmpty)
                }
            }
            .navigationTitle("Family settings")
            .fullScreenCover(isPresented: $setup) { SetupView { setup = false } }
            .translationTask(languages) { session in
                do {
                    try await session.prepareTranslation()
                    languagesResult = "Ready."
                } catch {
                    languagesResult = "Not downloaded yet: \(error.localizedDescription)"
                }
            }
            .task(id: store.mandarin) { voices = await Speaker.choices(for: store.mandarin ? "zh-CN" : "zh-HK") }
            .toolbar {
                Button("Done") {
                    store.setupDone = true
                    assistant.refreshHome()
                    dismiss()
                }
            }
        }
    }

    private var missedList: String {
        store.missed.map { item in
            let time = item.date.formatted(date: .abbreviated, time: .shortened)
            return "\(time): \(item.heard)" + (item.otherLanguage.isEmpty ? "" : " / \(item.otherLanguage)") + (item.did.map { " -> WRONG: \($0)" } ?? "")
        }.joined(separator: "\n")
    }

    /// Flushing to Times Square.
    private func testTrips() async {
        tripResult = "Checking…"
        do {
            let found = try await assistant.actions.ways(from: (40.7596, -73.8301, ""), to: (40.7580, -73.9855, ""))
            let words = assistant.brain.trip(["ways": found, "title": "去 Times Square", "mandarin": store.mandarin])
            tripResult = words.map { "Connected. Flushing to Times Square: " + $0.steps.map { $0.english }.joined(separator: " ") } ?? "Connected, but no trip was found."
            assistant.tripsRest = .distantPast
        } catch ActionProblem.server(let reason) {
            tripResult = reason.contains("newest bus-times") ? "Cloudflare still has the old file. Paste the newest bus-times.js there and deploy it." : reason
        } catch {
            tripResult = "Couldn't reach the server: \(error.localizedDescription)"
        }
    }

    private func testBus() async {
        busResult = "Checking…"
        do {
            let found = try await assistant.actions.buses()
            busResult = found.isEmpty ? "Connected. No buses on the way right now." : found.prefix(4).map { "\($0.line) to \($0.to): \($0.minutes) min" }.joined(separator: "\n")
        } catch ActionProblem.server(let reason) {
            busResult = reason
        } catch {
            busResult = "Couldn't reach that address: \(error.localizedDescription)"
        }
    }

    private func send(_ text: String) {
        guard !text.isEmpty else { return }
        typed = ""
        store.setupDone = true
        dismiss()
        assistant.run(text.traditional)
    }
}
