import SwiftUI

/// The one way anything is deleted: the same question, Delete and Cancel, on every screen.
struct AskToDelete: View {
    let what: String                   // 「牛奶」, 这个闹钟
    let english: Bool
    let delete: () -> Void
    let keep: () -> Void
    var inRow = false                  // 取消 and 删掉 side by side (inside `CancelDeleteRow`)

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Text("删掉" + what + "？").sized(D.Text.body, .semibold).multilineTextAlignment(.leading)
            if inRow {
                HStack(spacing: D.Space.gap) {
                    CancelButton(english: english, action: keep)
                    yes
                }
            } else {
                yes
                CancelButton(english: english, action: keep)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var yes: some View {
        DouDouButton(look: .delete, title: "删掉", glyph: .system("trash"), meaning: english ? "Delete" : nil, action: delete)
    }
}

/// Under the main button of something she is changing: 取消 on the left, 删掉 on the right, one row.
/// 删掉 asks first, in the same place. With nothing to delete yet, 取消 has the row to itself.
struct CancelDeleteRow: View {
    let what: String                   // as in `AskToDelete`
    let spoken: String                 // what VoiceOver reads for 删掉: 删掉这个闹钟
    let english: Bool
    @Binding var asking: Bool
    let cancel: () -> Void
    var delete: (() -> Void)? = nil

    var body: some View {
        if asking, let delete {
            AskToDelete(what: what, english: english, delete: delete, keep: { asking = false }, inRow: true)
        } else {
            HStack(spacing: D.Space.gap) {
                CancelButton(english: english, action: cancel)
                if delete != nil {
                    DeleteLink(words: "删掉", meaning: english ? "Delete" : nil, spoken: spoken) { asking = true }
                }
            }
        }
    }
}

/// The words that start a delete: a trash can, quiet ink, no box. Never red, never green. It asks first (`AskToDelete`).
struct DeleteLink: View {
    let words: String
    var fillsWidth = true
    var meaning: String? = nil         // the small English line (EN toggle on)
    var spoken: String? = nil          // what VoiceOver reads; the words if left out
    let press: () -> Void

    var body: some View {
        Button(action: press) {
            VStack(spacing: 0) {
                HStack(spacing: D.Space.inline) {
                    Image(systemName: "trash").accessibilityHidden(true)
                    Text(words)
                }
                .sized(D.Text.body, .semibold)
                if let meaning { Text(meaning).sized(D.Text.small) }
            }
            .foregroundStyle(D.quietInk)
            .padding(.horizontal, D.Space.inline)
            .frame(maxWidth: fillsWidth ? .infinity : nil, minHeight: D.Tap.min)
        }
        .buttonStyle(QuietPress())
        .accessibilityLabel(spoken ?? [words, meaning].compactMap { $0 }.joined(separator: ", "))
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
