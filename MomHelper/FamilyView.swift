import SwiftUI

/// Settings for you, in English. Mom never needs this screen.
struct FamilyView: View {
    @EnvironmentObject private var store: Store
    @EnvironmentObject private var assistant: Assistant
    @Environment(\.dismiss) private var dismiss
    @State private var refused: [String]?
    @State private var typed = ""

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
                    Picker("His voice", selection: $store.voiceID) {
                        Text("Best available").tag("")
                        ForEach(Speaker.voices(for: store.mandarin ? "zh-CN" : "zh-HK"), id: \.identifier) { voice in
                            Text(voice.name + (voice.quality == .premium ? " (Premium)" : voice.quality == .enhanced ? " (Enhanced)" : "")).tag(voice.identifier)
                        }
                    }
                    Button("Hear him") { assistant.sayHello() }
                    Picker("English", selection: $store.britishEnglish) {
                        Text("US").tag(false)
                        Text("UK").tag(true)
                    }
                } header: {
                    Text("2. Language")
                } footer: {
                    Text("DouDou understands Cantonese and Mandarin, mixed or not. Choose the one she uses most: he answers in it and listens for it first. English: wording and dates when EN is on (12/20 or 20/12). For a more natural voice, download one in the iPhone's Settings > Accessibility, under the voices for Chinese (Hong Kong), then pick it here.")
                }
                Section("3. Her home address") {
                    TextField("Street, city, state", text: $store.homeAddress)
                        .textContentType(.fullStreetAddress)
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
                    Picker("When she has finished talking", selection: $store.tapToFinish) {
                        Text("She taps to finish").tag(true)
                        Text("Stops by itself after 2 seconds").tag(false)
                    }
                    .pickerStyle(.inline)
                } header: {
                    Text("5. Listening")
                } footer: {
                    Text("If she forgets to tap, DouDou reminds her after 5 quiet seconds and goes ahead 5 seconds later. Answers to quick questions, like yes or no, always stop by themselves.")
                }
                Section {
                    Toggle("Use Apple's Clock app", isOn: $store.useClockApp)
                } header: {
                    Text("6. Alarms")
                } footer: {
                    Text("Off: the app sets its own full-screen alarms and can change or cancel them by voice. On: one-time alarms in the next 24 hours go to the Clock app instead. Needs the \"Mom Alarm\" shortcut from the README, and she must change or cancel those in Clock.")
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
                        VStack(alignment: .leading, spacing: 2) {
                            Text(item.heard.simplified)
                            if !item.otherLanguage.isEmpty {
                                Text("Second try: \(item.otherLanguage.simplified)").font(.footnote)
                            }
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
                    Text("7. Things DouDou didn't understand")
                } footer: {
                    Text("What she said, kept on this iPhone and cleared after 30 days. Let her know this list is here.")
                }
                Section {
                    Button("Clear her recent places and searches", role: .destructive) { store.recents = [] }
                        .disabled(store.recents.isEmpty)
                }
            }
            .navigationTitle("Family settings")
            .toolbar {
                Button("Done") {
                    store.setupDone = true
                    dismiss()
                }
            }
        }
    }

    private var missedList: String {
        store.missed.map { item in
            let time = item.date.formatted(date: .abbreviated, time: .shortened)
            return "\(time): \(item.heard)" + (item.otherLanguage.isEmpty ? "" : " / \(item.otherLanguage)")
        }.joined(separator: "\n")
    }

    private func send(_ text: String) {
        guard !text.isEmpty else { return }
        typed = ""
        store.setupDone = true
        dismiss()
        assistant.run(text.traditional)
    }
}

private struct HowToEditor: View {
    @Binding var item: HowTo

    var body: some View {
        Form {
            Section("What it is, in Chinese") { TextField("吸尘机", text: $item.title) }
            Section {
                TextField("扫地机 机械人", text: $item.keywords)
            } header: {
                Text("Other words she might use")
            } footer: {
                Text("Separate with spaces.")
            }
            Section {
                TextEditor(text: $item.steps).frame(minHeight: 220)
            } header: {
                Text("Steps, one per line, in Chinese")
            } footer: {
                Text("Example: 揿中间个大掣")
            }
        }
        .navigationTitle("Instructions")
    }
}
