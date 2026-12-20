import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// Today's doses, the reminders, the 7-day record and the form to add one.
struct MedicineView: View {
    @EnvironmentObject private var assistant: Assistant
    @EnvironmentObject private var store: Store
    @State private var picked: Set<String> = []        // the ones she says she took
    @State private var askDelete = false

    private static let chips = [("饭后吃", "With food"), ("空腹吃", "Empty stomach"), ("多喝水", "Plenty of water"), ("不要喝酒", "No alcohol"), ("不要吃西柚", "No grapefruit")]
    private static let dayNames = WeekName.short

    var body: some View {
        switch assistant.medScreen {
        case .log: log
        case .edit: if assistant.draft != nil { form }
        case .dose: if let dose = assistant.dose { answer(dose) }
        default: list
        }
    }

    @ViewBuilder private func english(_ words: String) -> some View {
        if store.showEnglish { Text(words).sized(15).foregroundStyle(Color.ink.opacity(0.8)) }
    }

    private func heading(_ words: String, _ meaning: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: D.Space.gap) {
            Text(words).sized(20, .bold)
            english(meaning)
            Spacer(minLength: 0)
        }
        .padding(.top, D.Space.inline)
    }

    static func clock(_ minutes: Int) -> String {
        let h = minutes / 60, part = h < 5 ? "凌晨" : h < 12 ? "早上" : h < 13 ? "中午" : h < 18 ? "下午" : "晚上"
        return "\(part) \(h % 12 == 0 ? 12 : h % 12):" + String(format: "%02d", minutes % 60)
    }

    private func card<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        content()
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(D.Space.edge)
            .card()
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
    }

    private func big(_ words: String, _ meaning: String, fill: Color, text: Color = .white, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 0) {
                Text(words).sized(20, .bold)
                if store.showEnglish { Text(meaning).sized(15) }
            }
            .foregroundStyle(text)
            .frame(maxWidth: .infinity, minHeight: D.Tap.row)
            .background(fill, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(fill == .white || fill == Color.parchment ? Color.gold : fill, lineWidth: 1.5))
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(.plain)
    }

    // MARK: The list

    private var list: some View {
        let today = store.doses(on: Date())
        return VStack(spacing: D.Space.gap) {
            HStack(alignment: .bottom, spacing: D.Space.inset) {
                Image("GoatMedicine").resizable().scaledToFit().frame(height: 112).accessibilityHidden(true).modifier(Hop(when: assistant.cheered))
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text("我的药").sized(28, .heavy)
                    Text(today.isEmpty ? "今天没有要吃的药" : "今天记录了 \(today.filter { $0.left.isEmpty }.count)/\(today.count) 次").sized(17)
                    english("My medicine")
                }
                .padding(.bottom, D.Space.inset)
                Spacer(minLength: 0)
            }
            if !today.isEmpty {
                heading("今天", "Today")
                ForEach(today) { dose in
                    Button {
                        picked = []
                        assistant.openDose(dose)
                    } label: {
                        card {
                            HStack(spacing: D.Space.gap) {
                                VStack(alignment: .leading, spacing: D.Space.line) {
                                    Text(Self.clock(dose.minutes)).sized(20, .heavy)
                                    Text(dose.reminder.meds.map { $0.name }.joined(separator: "、")).sized(17).multilineTextAlignment(.leading)
                                }
                                Spacer(minLength: 4)
                                pill(dose)
                            }
                        }
                    }
                    .buttonStyle(.plain)
                }
            }
            if !store.medicines.isEmpty {
                big("过去 7 天", "Last 7 days", fill: Color.parchment, text: Color.ink) { assistant.showMedicine(.log) }
                heading("提醒", "Reminders. Tap to change")
                ForEach(store.medicines) { reminder in
                    Button { assistant.editMedicine(reminder) } label: {
                        card {
                            HStack(spacing: D.Space.gap) {
                                VStack(alignment: .leading, spacing: D.Space.line) {
                                    Text(reminder.meds.map { $0.name }.joined(separator: " + ")).sized(20, .bold).multilineTextAlignment(.leading)
                                    Text(when(reminder))
                                        .sized(17).multilineTextAlignment(.leading)
                                }
                                Spacer(minLength: 4)
                                Text("改").sized(20, .bold).foregroundStyle(Color.jade)
                            }
                        }
                    }
                    .buttonStyle(.plain)
                }
            }
            big("＋ 加药", "Add a medicine", fill: Color.jade) {
                askDelete = false
                assistant.editMedicine(MedReminder())
            }
        }
    }

    // MARK: Answers as a small label

    private func state(_ dose: Dose) -> (words: String, meaning: String, fill: Color, text: Color) {
        let total = dose.reminder.meds.count, took = dose.record?.took.count ?? 0
        if dose.left.isEmpty, took == 0 { return ("跳过", "Skipped", Color(red: 0.92, green: 0.90, blue: 0.86), Color.ink) }
        if dose.left.isEmpty, took == total {
            let at = dose.record?.at ?? Date()
            let hour = Calendar.current.component(.hour, from: at) % 12, minute = Calendar.current.component(.minute, from: at)
            let words = String(format: "✓ %d:%02d", hour == 0 ? 12 : hour, minute)
            return (words, "Taken", Color(red: 0.86, green: 0.94, blue: 0.90), Color.jade)
        }
        if took > 0 { return ("✓ \(took)/\(total)", "Some", Color.parchment, Color.ink) }
        if !Calendar.current.isDateInToday(dose.day) { return ("没记录", "No record", .white, Color.ring) }
        return dose.due > Date() ? ("还没到", "Not yet", .white, Color.ink.opacity(0.7)) : ("还没记录", "Waiting", .white, Color.ring)
    }

    private func pill(_ dose: Dose, part: Bool = false) -> some View {
        let now = state(dose)
        let words: String = part ? String(Self.clock(dose.minutes).prefix(2)) + " " + now.words : now.words
        return VStack(spacing: 0) {
            Text(words).sized(17, .bold).lineLimit(1)
            english(now.meaning)
        }
        .foregroundStyle(now.text)
        .padding(.horizontal, D.Space.inset)
        .padding(.vertical, D.Space.gap)
        .background(now.fill, in: RoundedRectangle(cornerRadius: D.Radius.chip))
        .overlay(RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(now.fill == .white ? now.text : .clear, lineWidth: 1.5))
    }

    // MARK: One dose

    private func answer(_ dose: Dose) -> some View {
        let names: [String] = dose.left.map { $0.name }
        let chosen: [String] = names.filter { !picked.contains($0) }        // all are ticked to begin with
        let title: (String, String) = names.isEmpty ? ("记录好了", "Recorded") : dose.due > Date() ? ("还没到时间", "Not time yet") : ("吃药时间到了", "Time for your medicine")
        let tookWords: String = names.count < 2 ? "✓ 吃了" : chosen.count == names.count ? "✓ 全部吃了" : "✓ 吃了 \(chosen.count) 种"
        return VStack(spacing: D.Space.inset) {
            HStack(alignment: .bottom, spacing: D.Space.inset) {
                Image("GoatMedicine").resizable().scaledToFit().frame(height: 120).accessibilityHidden(true)
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text(title.0).sized(28, .heavy).minimumScaleFactor(0.8)
                    Text(Self.clock(dose.minutes)).sized(20)
                    english(title.1)
                }
                .padding(.bottom, D.Space.inset)
                Spacer(minLength: 0)
            }
            if names.isEmpty {
                card {
                    VStack(alignment: .leading, spacing: D.Space.gap) {
                        if let took = dose.record?.took, !took.isEmpty { Text("✓ 吃了：" + took.joined(separator: "、")).sized(20, .bold) }
                        if let skipped = dose.record?.skipped, !skipped.isEmpty { Text("跳过：" + skipped.joined(separator: "、")).sized(20, .bold) }
                    }
                }
                big("按错了，改记录", "Pressed by mistake: change it", fill: Color.parchment, text: Color.ink) { assistant.clearDose(dose) }
            } else {
                card {
                    VStack(spacing: 0) {
                        ForEach(dose.left) { med in
                            Button {
                                guard names.count > 1 else { return }
                                if picked.contains(med.name) { picked.remove(med.name) } else { picked.insert(med.name) }
                            } label: {
                                HStack(spacing: D.Space.inset) {
                                    if names.count > 1 {
                                        Image(systemName: picked.contains(med.name) ? "circle" : "checkmark.circle.fill")
                                            .sized(28).foregroundStyle(picked.contains(med.name) ? Color.line : Color.jade)
                                    }
                                    VStack(alignment: .leading, spacing: D.Space.line) {
                                        Text(med.name).sized(28, .bold).multilineTextAlignment(.leading)
                                        if !med.note.isEmpty { Text(med.note).sized(20).multilineTextAlignment(.leading) }
                                    }
                                    Spacer(minLength: 0)
                                }
                                .frame(minHeight: D.Tap.button)
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                big(chosen.isEmpty ? "先选吃了哪种" : tookWords, "Took it", fill: chosen.isEmpty ? Color.parchment : Color.jade, text: chosen.isEmpty ? Color.ink.opacity(0.7) : .white) {
                    guard !chosen.isEmpty else { return }
                    picked = []
                    assistant.answerDose(dose, chosen, took: true)
                }
                big("等一下", "Later. He asks again in an hour", fill: .white, text: Color.ink) { assistant.laterDose(dose) }
                big("这次跳过", "Skip this time", fill: .white, text: Color.ink) {
                    picked = []
                    assistant.answerDose(dose, names, took: false)
                }
            }
        }
    }

    // MARK: The last 7 days

    private var pastDays: [Date] { (0..<7).compactMap { Calendar.current.date(byAdding: .day, value: -$0, to: Date()) } }

    private func dayName(_ day: Date) -> String {
        Calendar.current.isDateInToday(day) ? "今天" : Calendar.current.isDateInYesterday(day) ? "昨天" : "周" + Self.dayNames[Calendar.current.component(.weekday, from: day) - 1]
    }

    private func shortDate(_ day: Date) -> String {
        let c = Calendar.current.dateComponents([.month, .day], from: day)
        return "\(c.month ?? 0)/\(c.day ?? 0)"
    }

    private var log: some View {
        VStack(spacing: D.Space.gap) {
            heading("过去 7 天", "Last 7 days")
            card {
                VStack(spacing: 0) {
                    ForEach(pastDays, id: \.self) { day in
                        HStack(alignment: .top, spacing: D.Space.gap) {
                            VStack(alignment: .leading, spacing: 0) {
                                Text(dayName(day)).sized(20, .bold)
                                Text(shortDate(day)).sized(15)
                            }
                            .frame(width: 58, alignment: .leading)
                            VStack(alignment: .leading, spacing: D.Space.gap) {
                                let doses = store.doses(on: day)
                                if doses.isEmpty { Text("—").sized(17) }
                                ForEach(doses) { dose in
                                    HStack(spacing: D.Space.gap) {
                                        pill(dose, part: true)
                                        Text(dose.reminder.meds.map { $0.name }.joined(separator: "、")).sized(17).lineLimit(2)
                                    }
                                }
                            }
                            Spacer(minLength: 0)
                        }
                        .padding(.vertical, D.Space.gap)
                        Divider().overlay(Color.gold.opacity(0.5))
                    }
                }
            }
            Text("「没记录」是没有按，不一定是没吃。").sized(17).frame(maxWidth: .infinity, alignment: .leading)
            english("No record means she didn't press, not that she missed it.")
            ShareLink(item: logText) {
                Text("发给家人").sized(20, .bold).foregroundStyle(Color.ink)
                    .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                    .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
                    .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.gold, lineWidth: 1.5))
            }
            .buttonStyle(.plain)
        }
    }

    private var logText: String {
        var lines = ["吃药记录"]
        for day in pastDays {
            lines.append(dayName(day) + " " + shortDate(day))
            for dose in store.doses(on: day) {
                let names = dose.reminder.meds.map { $0.name }.joined(separator: "、")
                lines.append("  \(Self.clock(dose.minutes)) \(names)：\(state(dose).words)")
            }
        }
        return lines.joined(separator: "\n")
    }

    private func when(_ reminder: MedReminder) -> String {
        let days = reminder.days.count == 7 ? "每天" : "每周" + reminder.days.map { Self.dayNames[$0] }.joined(separator: "、")
        let times = reminder.times.map { Self.clock($0) }.joined(separator: "、")
        return days + " " + times
    }

    // MARK: The form

    private var form: some View {
        let draft = Binding(get: { assistant.draft ?? MedReminder() }, set: { assistant.draft = $0 })
        return VStack(spacing: D.Space.gap) {
            VStack(alignment: .leading, spacing: D.Space.line) {
                Text(assistant.draftSaid.isEmpty ? "可以按红色按钮说，例如：「钙片，每天晚上九点，饭后吃」。" : "听到：" + assistant.draftSaid).sized(17)
                english("Press the red button and say it, or type. Say more to add or fix. Say 对 to save.")
                if !assistant.draftProblem.isEmpty { Text(assistant.draftProblem).sized(20, .bold).foregroundStyle(Color.ring) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(D.Space.inset)
            .background(Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.box))

            ForEach(draft.meds) { $med in
                card {
                    VStack(alignment: .leading, spacing: D.Space.gap) {
                        HStack {
                            heading("药名", "Name, as on the label")
                            if draft.wrappedValue.meds.count > 1 {
                                Button { assistant.draft?.meds.removeAll { $0.id == med.id } } label: {
                                    Text("删掉").sized(17, .bold).foregroundStyle(Color.ring).frame(minWidth: 56, minHeight: D.Tap.min).contentShape(Rectangle())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        field("照药瓶上写", text: $med.name, size: 20)
                        heading("要注意什么？", "Anything to watch for? Optional")
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 112), spacing: D.Space.gap)], spacing: D.Space.gap) {
                            ForEach(Self.chips, id: \.0) { chip in
                                let on = med.notes.contains(chip.0)
                                toggle(chip.0, chip.1, on: on) { if on { med.notes.removeAll { $0 == chip.0 } } else { med.notes.append(chip.0) } }
                            }
                        }
                        field("其他，例如：睡觉前吃", text: $med.other, size: 20)
                    }
                }
            }
            big("＋ 再加一种，一起吃", "Another one, taken at the same time", fill: Color.parchment, text: Color.ink) { assistant.draft?.meds.append(Medicine()) }

            card {
                VStack(alignment: .leading, spacing: D.Space.gap) {
                    heading("一天几次？", "How many times a day?")
                    HStack(spacing: D.Space.gap) {
                        ForEach(1...4, id: \.self) { count in
                            toggle("\(count) 次", "", on: draft.wrappedValue.times.count == count) {
                                assistant.draft?.times = [[480], [480, 1200], [480, 780, 1200], [480, 720, 1020, 1260]][count - 1]
                            }
                        }
                    }
                    heading("几点？", "What time?")
                    ForEach(draft.wrappedValue.times.indices, id: \.self) { index in
                        HStack {
                            Text("第 \(index + 1) 次").sized(20)
                            Spacer()
                            DatePicker("", selection: time(index), displayedComponents: .hourAndMinute)
                                .labelsHidden()
                                .environment(\.locale, Locale(identifier: "zh-Hans"))
                                .scaleEffect(1.25, anchor: .trailing)
                        }
                        .frame(minHeight: D.Tap.button)
                    }
                    heading("哪几天？", "Which days?")
                    HStack(spacing: D.Space.inline) {
                        ForEach(0..<7, id: \.self) { day in
                            let on = draft.wrappedValue.days.contains(day)
                            toggle(Self.dayNames[day], "", on: on) { if on { assistant.draft?.days.removeAll { $0 == day } } else { assistant.draft?.days.append(day) } }
                        }
                    }
                }
            }
            Text("没回答的话，都都每小时再提醒一次，晚上 10 点后不吵你。").sized(17).frame(maxWidth: .infinity, alignment: .leading)
            english("No answer: he asks again every hour, and stays quiet after 10 pm.")

            if let id = assistant.draft?.id, store.medicines.contains(where: { $0.id == id }) {
                if askDelete {
                    AskToDelete(what: "这个药提醒", english: store.showEnglish) {
                        askDelete = false
                        assistant.deleteMedicine(id)
                    } keep: { askDelete = false }
                } else {
                    Button { askDelete = true } label: {
                        Text("删掉这个提醒").sized(17, .bold).foregroundStyle(Color.ring).frame(minHeight: D.Tap.button).contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private func time(_ index: Int) -> Binding<Date> {
        Binding(
            get: {
                let minutes = assistant.draft?.times.indices.contains(index) == true ? assistant.draft!.times[index] : 480
                return Calendar.current.date(bySettingHour: minutes / 60, minute: minutes % 60, second: 0, of: Date()) ?? Date()
            },
            set: { new in
                guard assistant.draft?.times.indices.contains(index) == true else { return }
                let c = Calendar.current.dateComponents([.hour, .minute], from: new)
                assistant.draft?.times[index] = (c.hour ?? 8) * 60 + (c.minute ?? 0)
            }
        )
    }

    private func field(_ hint: String, text: Binding<String>, size: CGFloat) -> some View {
        TextField(hint, text: text)
            .sized(size)
            .submitLabel(.done)
            .padding(.horizontal, D.Space.inset)
            .frame(minHeight: D.Tap.button)
            .background(Color.cream, in: RoundedRectangle(cornerRadius: D.Radius.chip))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(Color.line, lineWidth: 1.5))
    }

    private func toggle(_ words: String, _ meaning: String, on: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 0) {
                Text(words).sized(17, .bold).lineLimit(1).minimumScaleFactor(0.7)
                if store.showEnglish && !meaning.isEmpty { Text(meaning).sized(15).lineLimit(1).minimumScaleFactor(0.7) }
            }
            .foregroundStyle(on ? Color.white : Color.ink)
            .frame(maxWidth: .infinity, minHeight: D.Tap.min)
            .background(on ? Color.ink : Color.cream, in: RoundedRectangle(cornerRadius: D.Radius.chip))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(on ? Color.ink : Color.gold, lineWidth: 1.5))
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.chip))
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}
