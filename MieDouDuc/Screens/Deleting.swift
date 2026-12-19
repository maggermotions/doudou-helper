import SwiftUI

/// The one way anything is deleted: the same question and the same two buttons, on every screen.
struct AskToDelete: View {
    let what: String                   // 「牛奶」, 这个闹钟
    let english: Bool
    let delete: () -> Void
    let keep: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("删掉" + what + "？").sized(20, .bold).multilineTextAlignment(.leading)
            HStack(spacing: 8) {
                pill("删掉", "Delete", fill: Color.ring, text: .white, action: delete)
                pill("不删", "Keep it", fill: Color.jade, text: .white, action: keep)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func pill(_ words: String, _ meaning: String, fill: Color, text: Color, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 0) {
                Text(words).sized(20, .bold)
                if english { Text(meaning).sized(15) }
            }
            .foregroundStyle(text)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(fill, in: RoundedRectangle(cornerRadius: D.Radius.button))
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.button))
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
        HStack(spacing: 12) {
            Text(offer.words).sized(17, .semibold).lineLimit(2).minimumScaleFactor(0.8).multilineTextAlignment(.leading)
            Spacer(minLength: 0)
            Button(action: undo) {
                VStack(spacing: 0) {
                    Text("撤销").sized(20, .heavy)
                    if english { Text("Undo").sized(15) }
                }
                .foregroundStyle(.white)
                .padding(.horizontal, 20)
                .frame(minHeight: 52)
                .background(Color.ring, in: RoundedRectangle(cornerRadius: D.Radius.button))
                .contentShape(RoundedRectangle(cornerRadius: D.Radius.button))
            }
            .buttonStyle(SoftPress())
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .frame(maxWidth: .infinity)
        .background(D.alert, in: RoundedRectangle(cornerRadius: D.Radius.button))
        .transition(.move(edge: .bottom).combined(with: .opacity))
    }
}

/// What was just deleted, and how to put it back.
struct UndoOffer: Identifiable {
    let id = UUID()
    let words: String
    let restore: () -> Void
}
