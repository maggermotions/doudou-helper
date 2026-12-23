import SwiftUI

/// The four default rates as ONE table: one white box, "1 美元 =" on top, hairlines between rows,
/// and under it, small, when the rates were fetched.
struct RateTable: View {
    let rows: [RateRow]

    var body: some View {
        VStack(spacing: D.Space.inline) {
            VStack(spacing: 0) {
                Text("1 美元 =").sized(D.Text.small).foregroundStyle(D.quietInk)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, D.Space.inset)
                    .padding(.vertical, D.Space.line)
                ForEach(rows) { row in
                    Divider().overlay(Color.divider)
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
            if let updated = rows.first?.updated {
                Text("汇率更新：" + Self.stamp.string(from: updated)).sized(D.Text.small).foregroundStyle(D.quietInk)
            }
        }
        .accessibilityElement(children: .combine)
    }

    private static let stamp: DateFormatter = {
        let format = DateFormatter()
        format.locale = Locale(identifier: "zh_Hans_CN")
        format.dateFormat = "M月d日 ah:mm"          // 12月23日 上午9:05
        return format
    }()
}
