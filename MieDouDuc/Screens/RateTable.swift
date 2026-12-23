import SwiftUI

/// The four default rates as ONE table: one white box, hairlines between rows.
struct RateTable: View {
    let rows: [RateRow]

    var body: some View {
        VStack(spacing: 0) {
            ForEach(Array(rows.enumerated()), id: \.element.id) { index, row in
                if index > 0 { Divider().overlay(Color.divider) }
                HStack(spacing: D.Space.inline) {
                    Text(row.name).sized(D.Text.body)
                    Text(row.code).sized(D.Text.small).foregroundStyle(.secondary)
                    Spacer()
                    Text(row.shown).sized(D.Text.body, .semibold)
                }
                .padding(.horizontal, D.Space.inset)
                .frame(minHeight: D.Tap.min)
            }
        }
        .padding(.vertical, D.Space.line)
        .card()          // white box with the soft shadow and no outline, like every other card
        .accessibilityElement(children: .combine)
    }
}
