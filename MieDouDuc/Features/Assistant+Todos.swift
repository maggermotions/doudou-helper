import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    func openList() async {
        // Without Reminders she can still reach her alarms and medicine here.
        guard let items = try? await actions.todoList() else {
            todos = []
            todosHidden = true
            listOpen = true
            return
        }
        todosHidden = false
        todos = items
        listOpen = true
    }

    /// Straight to the list, without a word: the 闹钟 feature row, and leaving the alarm wheels.
    func showList() {
        beginTurn()
        speaker.stop()
        pending = nil
        phase = .idle
        Task {
            await openList()
            AudioSession.release()
        }
    }

    /// The circle: done, or not done after all. It stays on screen, crossed out, until she leaves.
    func toggleDone(_ item: TodoItem) {
        guard let row = todos.firstIndex(where: { $0.id == item.id }) else { return }
        let done = !todos[row].done
        guard (try? actions.setTask(id: item.id, done: done)) != nil else { return reloadList() }
        todos[row].done = done
        if done { cheered = Date() }
        hush()
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
    }

    func delete(_ item: TodoItem) {
        guard (try? actions.deleteTask(id: item.id)) != nil else { return reloadList() }
        todos.removeAll { $0.id == item.id }
        hush()
        refreshHome()
        offerUndo("已删掉「" + item.title.simplified + "」") { [self] in
            Task {
                if let id = try? await actions.addTask(title: item.title, due: item.due, hasTime: item.timed, repeats: item.repeats), item.done { try? actions.setTask(id: id, done: true) }
                await openList()
                refreshHome()
            }
        }
    }

    func newTask() {
        hush()
        taskProblem = ""
        taskForm = TaskDraft()
    }

    func editTask(_ item: TodoItem) {
        hush()
        var form = TaskDraft(id: item.id, title: item.title.simplified)
        form.remind = item.due != nil          // fixing the words never switches a reminder on by itself
        form.repeats = item.repeats
        if let due = item.due { form.when = due > Date() ? due : item.repeats.next(after: due) ?? form.when }
        // A day without a time: nine in the morning, never midnight.
        if !item.timed, let due = item.due, let nine = Calendar.current.date(bySettingHour: 9, minute: 0, second: 0, of: due), nine > Date() { form.when = nine }
        taskProblem = ""
        taskForm = form
    }

    /// "设提醒时间" right after he wrote something down.
    func openTaskTime() async {
        await openList()
        if let item = todos.first(where: { $0.id == lastTask }) {
            editTask(item)
            taskForm?.remind = true            // she asked to set the time, so the time choices show
        }
    }

    func saveTask() {
        guard let form = taskForm, !savingTask else { return }
        let title = form.title.trimmingCharacters(in: .whitespacesAndNewlines), due = form.remind ? form.when : nil
        guard !title.isEmpty else { return }
        beginTurn()
        let thisVisit = visit
        savingTask = true
        taskProblem = ""
        // New from the form, or the one he just wrote down getting its first time (she chose to pick it herself).
        let newReminder = due != nil && (form.id == nil || (form.id == lastTask && !actions.taskHasTime(id: lastTask ?? "")))
        Task {
            defer { savingTask = false }
            do {
                if let id = form.id {
                    try await actions.changeTask(id: id, title: title, due: due, repeats: form.repeats)
                } else {
                    try await actions.addTask(title: title, due: due, hasTime: true, repeats: form.repeats)
                }
                guard visit == thisVisit else { return }
                if newReminder { thumbsUp = Date() }          // not for a plain to-do or a change
                taskForm = nil
                await openList()
                refreshHome()
                speak(due == nil ? spoken("記低咗。", "記下了。") : spoken("較好喇。到時我會提你。", "設好了。到時候我會提醒你。")) { AudioSession.release() }
            } catch {
                guard visit == thisVisit else { return }
                taskProblem = "没有保存到。请再按一次「保存」。"          // the form stays, with what she wrote
                print("Couldn't save to Reminders:", error)
                speak(spoken("未儲存到。請你再撳一次保存。", "沒有保存到。請再按一次保存。")) { AudioSession.release() }
            }
        }
    }

    /// From the form, after she said she's sure.
    func deleteFromForm() {
        guard let id = taskForm?.id, let item = todos.first(where: { $0.id == id }) else { return }
        taskForm = nil
        delete(item)
    }

    /// She pressed a reminder that rang, or "做好了" on it.
    func taskAnswered(_ id: String, answer: String) {
        if answer == "done" {
            try? actions.finishTask(id: id)
            cheered = Date()
            refreshHome()
        } else if answer != UNNotificationDismissActionIdentifier {
            goHome()
            Task { await openList() }
        }
    }

    /// Something else changed the list meanwhile, such as the Reminders app.
    func reloadList() {
        Task { if let items = try? await actions.todoList() { todos = items } }
    }
}
