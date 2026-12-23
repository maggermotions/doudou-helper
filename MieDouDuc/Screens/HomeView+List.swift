import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension HomeView {
    /// Save and cancel of the reminder form, always in view.
    var taskButtons: some View {
        let form = assistant.taskForm ?? TaskDraft()
        return HStack(spacing: D.Space.gap) {
            smallButton(form.id == nil ? "取消" : "不改", form.id == nil ? "Cancel" : "Keep as it was", nil) { assistant.taskForm = nil }
            smallButton(assistant.savingTask ? "等一等…" : "保存", "Save", Color.jade) {
                UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
                assistant.saveTask()
            }
            .disabled(!form.ready || assistant.savingTask)
            .opacity(form.ready ? 1 : 0.45)
        }
        .padding(.top, D.Space.gap)
        .padding(.bottom, D.Space.inset)
    }

    var todoList: some View {
        VStack(spacing: D.Space.gap) {
            HStack(alignment: .bottom, spacing: D.Space.gap) {
                goat("GoatNotes", height: 112).modifier(Hop(when: assistant.cheered))
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text("清单").sized(D.Text.talk, .semibold)
                    Text("\(alarms.count) 个闹钟，\(todosLeft) 件事").sized(D.Text.body)
                    english("\(alarms.count) alarms, \(todosLeft) to do")
                }
                .padding(.bottom, D.Space.inset)
                Spacer(minLength: 0)
            }
            Button { assistant.showMedicine(.list) } label: {
                HStack(spacing: D.Space.gap) {
                    Image(systemName: "pills.fill").sized(D.Icon.regular).foregroundStyle(Color.jade).frame(width: 32)
                    VStack(alignment: .leading, spacing: 0) {
                        Text("我的药").sized(D.Text.body, .semibold)
                        english("My medicine")
                    }
                    Spacer(minLength: 0)
                    Text(medicineCount).sized(D.Text.body).foregroundStyle(Color.ink)          // values are ink, regular weight
                    Image(systemName: "chevron.right").sized(D.Text.body, .bold).foregroundStyle(Color.jade)
                }
                .padding(.horizontal, D.Space.edge)
                .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                .background(Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(.edge, lineWidth: 1))
                .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
            }
            .buttonStyle(.plain)
            alarmSection
            HStack(alignment: .center) {
                heading("要做的事", "To do", top: false)
                addButton("加一件") { assistant.newTask() }
            }
            if assistant.todos.isEmpty {
                Text(assistant.todosHidden ? "现在看不到清单。等一下再试一次。" : "没有要做的事。").sized(D.Text.body).foregroundStyle(D.quietInk).frame(maxWidth: .infinity, alignment: .leading)
            } else {
                VStack(spacing: 0) {
                    ForEach(assistant.todos) { item in
                        if removing == item.id { removeRow(item) } else { todoRow(item) }
                        if item.id != assistant.todos.last?.id { Divider().overlay(Color.divider) }
                    }
                }
                .card()
            }
            Link(destination: URL(string: "x-apple-reminderkit://")!) { appLink("打开 Reminders app") }
        }
        .onDisappear {
            changing = nil
            removing = nil
            addingAlarm = false
        }
    }

    func heading(_ words: String, _ meaning: String, top: Bool = true) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: D.Space.gap) {
            Text(words).sized(D.Text.body, .semibold)
            english(meaning)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.top, top ? D.Space.inline : 0)
    }

    func appLink(_ words: String) -> some View {
        HStack(spacing: D.Space.gap) {
            Text(words).sized(D.Text.note, .semibold)
            Image(systemName: "arrow.up.right").sized(D.Icon.small, .bold)
        }
        .foregroundStyle(Color.jade)
        .frame(minHeight: D.Tap.min)
        .contentShape(Rectangle())
    }

    /// Dated ones first, soonest at the top, then the repeating ones by time of day.
    var alarms: [SavedAlarm] {
        store.alarms.filter { $0.at != nil && $0.timer == nil }.sorted { ($0.at ?? .distantFuture) < ($1.at ?? .distantFuture) }
            + store.alarms.filter { $0.at == nil }.sorted { $0.hour * 60 + $0.minute < $1.hour * 60 + $1.minute }
    }

    @ViewBuilder var alarmSection: some View {
        HStack(alignment: .center) {
            heading("闹钟", "Alarms", top: false)
            addButton("加闹钟") { changing = nil; addingAlarm.toggle() }
        }
        if addingAlarm { alarmAdder }
        if alarms.isEmpty {
            Text("没有闹钟。").sized(D.Text.body).foregroundStyle(D.quietInk).frame(maxWidth: .infinity, alignment: .leading)
        } else {
            VStack(spacing: 0) {
                ForEach(alarms) { alarm in
                    if changing == alarm.id { alarmEditor(alarm) } else { alarmRow(alarm) }
                    if alarm.id != alarms.last?.id { Divider().overlay(Color.divider) }
                }
            }
            .card()
        }
    }

    func addButton(_ words: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(words, systemImage: "plus").sized(D.Text.body, .semibold).foregroundStyle(Color.jadeInk)
                .padding(.horizontal, D.Space.edge).frame(minHeight: D.Tap.min)
                .background(Color.celadon, in: RoundedRectangle(cornerRadius: D.Radius.box)).overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1)).contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(.plain)
    }

    /// The same wheels as changing an alarm, for a new one.
    var alarmAdder: some View {
        VStack(spacing: D.Space.gap) {
            AlarmPicker(asked: "", english: store.showEnglish) { picked in
                let when = assistant.alarmWords(picked)
                return when.day + " " + when.time
            } save: { picked in
                addingAlarm = false
                assistant.addAlarm(picked)
            }
            smallButton("不加", "Cancel", nil) { addingAlarm = false }
        }
    }

    func skipWords(_ day: Date) -> String {
        let clock = Calendar.current
        return clock.isDateInToday(day) ? "今天" : clock.isDateInTomorrow(day) ? "明天" : day.formatted(Date.FormatStyle(locale: Locale(identifier: "zh-Hans")).month().day())
    }

    func alarmRow(_ alarm: SavedAlarm) -> some View {
        let words = assistant.alarmWords(alarm)
        return Button {
            newTime = alarm.at ?? Calendar.current.date(bySettingHour: alarm.hour, minute: alarm.minute, second: 0, of: Date()) ?? Date()
            changing = alarm.id
            dropping = false
        } label: {
            HStack(spacing: D.Space.gap) {
                Image(systemName: "alarm").sized(D.Icon.regular).foregroundStyle(Color.jade).frame(width: 32)
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text(words.time).sized(D.Text.body, .semibold)
                    Text(words.day).sized(D.Text.body).multilineTextAlignment(.leading)
                }
                Spacer(minLength: 0)
                Text("改").sized(D.Text.body, .semibold).foregroundStyle(Color.jade)
            }
            .padding(.horizontal, D.Space.edge)
            .frame(minHeight: D.Tap.button)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    func alarmEditor(_ alarm: SavedAlarm) -> some View {
        VStack(spacing: D.Space.gap) {
            // The same wheels as when she set it: time, AM/PM, and which days.
            AlarmPicker(asked: "", english: store.showEnglish, start: alarm) { picked in
                let when = assistant.alarmWords(picked)
                return when.day + " " + when.time
            } save: { picked in
                changing = nil
                assistant.change(alarm, to: picked)
            }
            smallButton("不改", "Keep", nil) { changing = nil }
            // A day she switched off can be switched back on.
            ForEach((alarm.skips ?? []).filter { $0 >= Calendar.current.startOfDay(for: Date()) }, id: \.self) { day in
                smallButton(skipWords(day) + "照响", "Ring again", Color.jade) {
                    changing = nil
                    assistant.ringAgain(alarm, on: day)
                }
            }
            if dropping {
                AskToDelete(what: "这个闹钟", english: store.showEnglish) {
                    changing = nil
                    dropping = false
                    assistant.delete(alarm)
                } keep: { dropping = false }
                .padding(.top, D.Space.gap)
            } else {
                Button { dropping = true } label: {
                    Text("删掉这个闹钟").sized(D.Text.note, .semibold).foregroundStyle(D.quietInk).frame(maxWidth: .infinity, minHeight: D.Tap.min).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(.top, D.Space.gap)
            }
        }
        .padding(D.Space.inset)
    }

    func smallButton(_ words: String, _ meaning: String, _ color: Color?, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 0) {
                Text(words).sized(D.Text.body, .semibold)
                if store.showEnglish { Text(meaning).sized(D.Text.small) }
            }
            .foregroundStyle(color == nil ? Color.jadeInk : Color.white)          // plain: white, jade-ink, jade line; solid: jade, white
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .background { if color == Color.jade { SolidBackground(shape: RoundedRectangle(cornerRadius: D.Radius.box)) } else { RoundedRectangle(cornerRadius: D.Radius.box).fill(color ?? Color.white) } }
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(color ?? Color.jade, lineWidth: 1))
        }
        .buttonStyle(DouDouFillPressStyle())          // pressed: darker fill, no shrink
    }

    var todosLeft: Int { assistant.todos.filter { !$0.done }.count }

    func dueWords(_ due: Date, timed: Bool) -> String {
        let day = Date.FormatStyle(locale: Locale(identifier: "zh-Hans")).month().day().weekday()
        return due.formatted(timed ? day.hour().minute() : day)
    }

    func todoRow(_ item: TodoItem) -> some View {
        HStack(spacing: D.Space.inline) {
            Button { assistant.toggleDone(item) } label: {
                HStack(spacing: D.Space.gap) {
                    Image(systemName: item.done ? "checkmark.circle.fill" : "circle")
                        .sized(D.Icon.large)
                        .foregroundStyle(Color.jade)
                    VStack(alignment: .leading, spacing: D.Space.line) {
                        Text(item.title.simplified)
                            .sized(D.Text.body, .semibold)
                            .strikethrough(item.done)
                            .multilineTextAlignment(.leading)
                        if let due = item.due {
                            Text(dueWords(due, timed: item.timed)).sized(D.Text.body)
                            if !item.repeats.every.isEmpty { Label(item.repeats.words, systemImage: "repeat").sized(D.Text.body) }
                        }
                    }
                    .opacity(item.done ? 0.7 : 1)
                    Spacer(minLength: 0)
                }
                .frame(minHeight: D.Tap.button)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(item.title.simplified + (item.done ? "，完成了" : "，按一下就完成"))
            Button { assistant.editTask(item) } label: {
                Text("改").sized(D.Text.body, .semibold).foregroundStyle(Color.jade)
                    .frame(width: D.Tap.min, height: D.Tap.button)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("改「" + item.title.simplified + "」，或者设提醒时间")
            Button { withAnimation { removing = item.id } } label: {
                Image(systemName: "trash").sized(D.Icon.regular).foregroundStyle(D.quietInk)
                    .frame(width: D.Tap.min, height: D.Tap.button)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("删除「" + item.title.simplified + "」")
        }
        .padding(.leading, D.Space.edge)
        .padding(.trailing, D.Space.inline)
    }

    /// Pressing the bin asks first, right there in the row.
    func removeRow(_ item: TodoItem) -> some View {
        AskToDelete(what: "「" + item.title.simplified + "」", english: store.showEnglish) {
            removing = nil
            withAnimation { assistant.delete(item) }
        } keep: { withAnimation { removing = nil } }
        .padding(D.Space.inset)
        .background { Rectangle().fill(Color.parchment) }
    }
}
