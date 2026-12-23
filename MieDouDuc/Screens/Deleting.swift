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
                DouDouButton(look: .delete, title: "删掉", glyph: .system("trash"), meaning: english ? "Delete" : nil, action: delete)
                DouDouButton(look: .main, title: "不删", meaning: english ? "Keep it" : nil, action: keep)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// The words that start a delete: a trash can, quiet ink, no box. Never red, never green. It asks first (`AskToDelete`).
struct DeleteLink: View {
    let words: String
    var fillsWidth = true
    let press: () -> Void

    var body: some View {
        Button(action: press) {
            HStack(spacing: D.Space.inline) {
                Image(systemName: "trash").accessibilityHidden(true)
                Text(words)
            }
            .sized(D.Text.body, .semibold)
            .foregroundStyle(D.quietInk)
            .padding(.horizontal, D.Space.inline)
            .frame(maxWidth: fillsWidth ? .infinity : nil, minHeight: D.Tap.min)
        }
        .buttonStyle(QuietPress())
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
