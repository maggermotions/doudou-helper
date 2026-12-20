import SwiftUI

/// The one way anything is deleted: the same question and the same two buttons, on every screen.
struct AskToDelete: View {
    let what: String                   // 「牛奶」, 这个闹钟
    let english: Bool
    let delete: () -> Void
    let keep: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Text("删掉" + what + "？").sized(20, .bold).multilineTextAlignment(.leading)
            HStack(spacing: D.Space.gap) {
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
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .background(fill, in: RoundedRectangle(cornerRadius: D.Radius.box))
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
        HStack(spacing: D.Space.inset) {
            Text(offer.words).sized(17, .semibold).lineLimit(2).minimumScaleFactor(0.8).multilineTextAlignment(.leading)
            Spacer(minLength: 0)
            Button(action: undo) {
                VStack(spacing: 0) {
                    Text("撤销").sized(20, .heavy)
                    if english { Text("Undo").sized(15) }
                }
                .foregroundStyle(.white)
                .padding(.horizontal, D.Space.edge)
                .frame(minHeight: D.Tap.button)
                .background(Color.ring, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
            }
            .buttonStyle(SoftPress())
        }
        .padding(.horizontal, D.Space.edge)
        .padding(.vertical, D.Space.gap)
        .frame(maxWidth: .infinity)
        .background(D.alert, in: RoundedRectangle(cornerRadius: D.Radius.box))
        .transition(.move(edge: .bottom).combined(with: .opacity))
    }
}

/// What was just deleted, and how to put it back.
struct UndoOffer: Identifiable {
    let id = UUID()
    let words: String
    let restore: () -> Void
}
