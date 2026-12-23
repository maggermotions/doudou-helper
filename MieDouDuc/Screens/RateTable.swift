import SwiftUI

/// The rates as ONE table: one white box, "USD =" and a number box on top, hairlines between rows,
/// and under it, small, when the rates were fetched. She types any amount and every row follows.
struct RateTable: View {
    let rows: [RateRow]
    let english: Bool
    var onTyping: (Bool) -> Void = { _ in }          // the number pad is up or down
    @State private var typed: String
    @State private var last: Double          // shown again if she leaves the box empty
    @FocusState private var writing: Bool

    init(rows: [RateRow], amount: Double, english: Bool, onTyping: @escaping (Bool) -> Void = { _ in }) {
        self.rows = rows
        self.english = english
        self.onTyping = onTyping
        _typed = State(initialValue: Self.plain(amount))
        _last = State(initialValue: amount)
    }

    private var amount: Double { Double(typed.replacingOccurrences(of: ",", with: ".")) ?? last }

    var body: some View {
        VStack(spacing: D.Space.inline) {
            VStack(spacing: 0) {
                HStack(spacing: D.Space.inline) {
                    Text("USD =").sized(D.Text.body).frame(maxWidth: .infinity, alignment: .leading)
                    numberBox
                }
                .padding(.horizontal, D.Space.inset)
                .padding(.vertical, D.Space.line)
                ForEach(rows) { row in
                    Divider().overlay(Color.divider)
                    HStack(spacing: D.Space.inline) {
                        Text(row.name).sized(D.Text.body)
                        Text(row.code).sized(D.Text.small).foregroundStyle(.secondary)
                        Spacer()
                        Text(row.shown(for: amount)).sized(D.Text.body, .semibold)
                    }
                    .padding(.horizontal, D.Space.inset)
                    .frame(minHeight: D.Tap.min)
                    .accessibilityElement(children: .combine)
                }
            }
            .padding(.vertical, D.Space.line)
            .card()          // white box with the soft shadow and no outline, like every other card
            if writing {          // the number pad has no Done key of its own
                DouDouButton(look: .main, title: "好", meaning: english ? "Done" : nil) { writing = false }
            }
            if let updated = rows.first?.updated {
                Text("汇率更新：" + Self.stamp.string(from: updated)).sized(D.Text.small).foregroundStyle(D.quietInk)
            }
        }
        .onDisappear { onTyping(false) }
        .onChange(of: writing) {
            onTyping(writing)
            if writing {          // tapping the box clears it, so she just types the new number
                last = amount
                typed = ""
            } else if Double(typed.replacingOccurrences(of: ",", with: ".")) == nil {
                typed = Self.plain(last)
            }
        }
    }

    /// The field fills the box, so a tap anywhere in it brings up the number pad. The "$" is part of its words.
    private var numberBox: some View {
        TextField("$" + Self.plain(last), text: Binding(
            get: { typed.isEmpty ? "" : "$" + typed },
            set: { typed = String($0.filter { $0.isNumber || $0 == "." || $0 == "," }.prefix(9)) }))
            .sized(D.Text.talk, .semibold)
            .multilineTextAlignment(.trailing)
            .keyboardType(.decimalPad)
            .focused($writing)
            .accessibilityLabel("美元数目")
            .accessibilityIdentifier("dollars")
            .padding(.horizontal, D.Space.gap)
            .frame(maxWidth: .infinity, minHeight: D.Tap.min)
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1))          // one-off: the same outline as the other fields
            .contentShape(Rectangle())
            .onTapGesture { writing = true }
    }

    private static func plain(_ value: Double) -> String {
        value.formatted(.number.grouping(.never).precision(.fractionLength(0...2)).locale(Locale(identifier: "en_US")))
    }

    private static let stamp: DateFormatter = {
        let format = DateFormatter()
        format.locale = Locale(identifier: "zh_Hans_CN")
        format.dateFormat = "M月d日 ah:mm"          // 12月23日 上午9:05
        return format
    }()
}
