import SwiftUI

/// The one way anything is deleted: the same question and the same two buttons, on every screen.
struct AskToDelete: View {
    let what: String                   // 「牛奶」, 这个闹钟
    let english: Bool
    let delete: () -> Void
    let keep: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Text("删掉" + what + "？").sized(D.Text.body, .semibold).multilineTextAlignment(.leading)
            HStack(spacing: D.Space.gap) {
                pill("删掉", "Delete", fill: .white, text: D.quietInk, action: delete)
                pill("不删", "Keep it", fill: Color.jade, text: .white, action: keep)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func pill(_ words: String, _ meaning: String, fill: Color, text: Color, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 0) {
                Text(words).sized(D.Text.body, .semibold)
                if english { Text(meaning).sized(D.Text.small) }
            }
            .foregroundStyle(text)
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .background(fill, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1))
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(SoftPress())
    }
}

/// After anything is deleted: ten seconds to change her mind.
struct UndoBar: View {
    let offer: UndoOffer
    let english: Bool
    let undo: () -> Void

    var body: some View {
        UndoAlertBar(message: offer.words, actionTitle: english ? "撤销 Undo" : "撤销", onUndo: undo)
            .transition(.move(edge: .bottom).combined(with: .opacity))
    }
}

/// What was just deleted, and how to put it back.
struct UndoOffer: Identifiable {
    let id = UUID()
    let words: String
    let restore: () -> Void
}
