import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// One thing to do: what it is, and when she wants to be reminded. Big choices first, the exact day and time below.
struct TaskEditor: View {
    @EnvironmentObject private var assistant: Assistant
    @EnvironmentObject private var store: Store
    @FocusState private var writing: Bool

    private var form: Binding<TaskDraft> { Binding(get: { assistant.taskForm ?? TaskDraft() }, set: { if assistant.taskForm != nil { assistant.taskForm = $0 } }) }
    private let days: [(String, Int)] = [("今天", 0), ("明天", 1), ("后天", 2), ("下星期", 7)]
    private let times: [(String, Int)] = [("早上 9 点", 9), ("中午 12 点", 12), ("下午 3 点", 15), ("晚上 7 点", 19)]
    private let repeats: [(String, String, String)] = [("只一次", "", "Once"), ("每天", "daily", "Every day"), ("每个星期", "weekly", "Every week"), ("每个月", "monthly", "Every month")]
    private var chinese: Locale { Locale(identifier: "zh-Hans") }
    private var past: Bool { form.wrappedValue.past }
    @State private var sure = false

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Text(form.wrappedValue.id == nil ? "加一件事" : "提醒我").sized(28, .heavy)
            TextField("例如：买牛奶", text: form.title)
                .sized(20, .semibold)
                .focused($writing)
                .submitLabel(.done)
                .padding(.horizontal, D.Space.edge)
                .frame(minHeight: D.Tap.button)
                .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.line, lineWidth: 1.5))
            HStack(spacing: D.Space.gap) {
                choice("要提醒", "Remind me", on: form.wrappedValue.remind) { form.wrappedValue.remind = true }
                choice("不用提醒", "No reminder", on: !form.wrappedValue.remind) { form.wrappedValue.remind = false }
            }
            if form.wrappedValue.remind { timing }
            if past { Text("这个时间已经过了。请选晚一点的。").sized(17, .semibold).foregroundStyle(Color.ring) }
            if !assistant.taskProblem.isEmpty { Text(assistant.taskProblem).sized(17, .semibold).foregroundStyle(Color.ring) }
            if form.wrappedValue.id != nil { removing }
        }
        .onAppear { writing = form.wrappedValue.id == nil }
    }

    /// At the very bottom, and only after a second press.
    @ViewBuilder private var removing: some View {
        if sure {
            AskToDelete(what: "「" + form.wrappedValue.title + "」", english: store.showEnglish) { assistant.deleteFromForm() } keep: { sure = false }
        } else {
            Button { sure = true } label: {
                Text("删掉这件事").sized(17, .bold).foregroundStyle(Color.ring).frame(maxWidth: .infinity, minHeight: D.Tap.min).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
    }

    private var timing: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            label("哪一天？", "Which day?")
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 4), spacing: D.Space.gap) {
                ForEach(days, id: \.1) { day in
                    choice(day.0, "", on: Calendar.current.isDate(form.wrappedValue.when, inSameDayAs: onDay(day.1))) { form.wrappedValue.when = onDay(day.1) }
                }
            }
            DatePicker("其他日子", selection: form.when, in: Calendar.current.startOfDay(for: Date())..., displayedComponents: .date)
                .sized(17)
                .environment(\.locale, chinese)
            Divider().overlay(Color.gold.opacity(0.5))
            label("几点？", "What time?")
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 2), spacing: D.Space.gap) {
                ForEach(times, id: \.1) { time in
                    choice(time.0, "", on: at(time.1) == form.wrappedValue.when) { form.wrappedValue.when = at(time.1) }
                }
            }
            DatePicker("其他时间", selection: form.when, displayedComponents: .hourAndMinute)
                .sized(17)
                .environment(\.locale, chinese)
            Divider().overlay(Color.gold.opacity(0.5))
            label("要重复吗？", "Repeat?")
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 2), spacing: D.Space.gap) {
                ForEach(repeats, id: \.1) { choices in
                    choice(choices.0, choices.2, on: form.wrappedValue.repeats.every == choices.1) {
                        if form.wrappedValue.repeats.every != choices.1 { form.wrappedValue.repeats = TaskRepeat(every: choices.1) }
                    }
                }
            }
        }
        .padding(D.Space.inset)
        .card()
    }

    private func label(_ words: String, _ meaning: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: D.Space.gap) {
            Text(words).sized(20, .bold)
            if store.showEnglish { Text(meaning).sized(15) }
        }
    }

    private func choice(_ words: String, _ meaning: String, on: Bool, action: @escaping () -> Void) -> some View {
        Button { writing = false; action() } label: {
            VStack(spacing: 0) {
                HStack(spacing: D.Space.inline) {
                    if on { Image(systemName: "checkmark").sized(15, .bold) }
                    Text(words).sized(17, .bold).lineLimit(1).minimumScaleFactor(0.7)
                }
                if store.showEnglish && !meaning.isEmpty { Text(meaning).sized(15).lineLimit(1).minimumScaleFactor(0.7) }
            }
            .foregroundStyle(on ? Color.white : Color.ink)
            .frame(maxWidth: .infinity, minHeight: D.Tap.min)
            .background(on ? Color.jade : Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.chip))
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.chip))
        }
        .buttonStyle(SoftPress())
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    /// The same time on another day.
    private func onDay(_ ahead: Int) -> Date {
        let calendar = Calendar.current, now = form.wrappedValue.when
        let day = calendar.date(byAdding: .day, value: ahead, to: calendar.startOfDay(for: Date())) ?? now
        return calendar.date(bySettingHour: calendar.component(.hour, from: now), minute: calendar.component(.minute, from: now), second: 0, of: day) ?? now
    }

    /// Another time on the same day.
    private func at(_ hour: Int) -> Date {
        Calendar.current.date(bySettingHour: hour, minute: 0, second: 0, of: form.wrappedValue.when) ?? form.wrappedValue.when
    }
}
