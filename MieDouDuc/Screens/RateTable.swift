import SwiftUI

/// The four default rates as ONE table: one white box, one outline, hairlines between rows.
struct RateTable: View {
    let rows: [RateRow]

    var body: some View {
        VStack(spacing: 0) {
            ForEach(Array(rows.enumerated()), id: \.element.id) { index, row in
                if index > 0 { Divider().background(Color.jadeEdge.opacity(0.35)) }
                HStack(spacing: D.Space.inline) {
                    Text(row.name).sized(D.Text.body)
                    Text(row.code).sized(D.Text.small).foregroundStyle(.secondary)
                    Spacer()
                    Text(row.shown).sized(D.Text.body, .bold)
                }
                .padding(.horizontal, D.Space.inset)
                .frame(minHeight: D.Tap.min)
            }
        }
        .padding(.vertical, D.Space.line)
        .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
        .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jadeEdge, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
        .accessibilityElement(children: .combine)
    }
}
