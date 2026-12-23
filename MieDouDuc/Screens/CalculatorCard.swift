import SwiftUI

/// A plain calculator with big keys, inside the app. The sum she typed stays above the answer so she can check it, and he says the answer.
struct CalculatorCard: View {
    let english: Bool
    let answered: (String) -> Void
    @State private var shown = "0"         // the number on the screen
    @State private var line = ""           // "84 + 20 =" above it
    @State private var stored: Double?
    @State private var op: String?
    @State private var fresh = true        // the next digit starts a new number

    private let keys: [[String]] = [["C", "⌫", "%", "÷"], ["7", "8", "9", "×"], ["4", "5", "6", "−"], ["1", "2", "3", "+"], ["±", "0", ".", "="]]

    var body: some View {
        VStack(spacing: D.Space.gap) {
            VStack(alignment: .trailing, spacing: D.Space.line) {
                Text(line.isEmpty ? " " : line).sized(D.Text.body).foregroundStyle(D.quietInk).lineLimit(1).minimumScaleFactor(0.5)
                Text(shown).sized(D.Text.title, .heavy, design: .rounded).lineLimit(1).minimumScaleFactor(0.4)
                    .accessibilityLabel(english ? "Shows \(shown)" : "显示 \(shown)")
            }
            .frame(maxWidth: .infinity, alignment: .trailing)
            .padding(.horizontal, D.Space.inset)
            .padding(.vertical, D.Space.inline)
            .background(Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.box))
            ForEach(keys, id: \.self) { row in
                HStack(spacing: D.Space.gap) {
                    ForEach(row, id: \.self) { key in
                        Button { press(key) } label: {
                            Text(key).sized(D.Text.talk, .semibold, design: .rounded)
                                .foregroundStyle(color(key).text)
                                .frame(maxWidth: .infinity, minHeight: D.Tap.min)
                                .background(color(key).back, in: RoundedRectangle(cornerRadius: D.Radius.box))
                                .overlay { if color(key).back == Color.white { RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1) } }          // only the white number keys need an outline
                                .contentShape(Rectangle())
                        }
                        .buttonStyle(SoftPress())
                        .frame(maxWidth: .infinity)
                        .accessibilityLabel(spoken(key))
                    }
                }
            }
        }
        .padding(D.Space.inset)
        .card()
    }

    private func color(_ key: String) -> (back: Color, text: Color) {
        if key == "=" { return (Color.jade, .white) }
        // The sums are solid jade like "="; the one just pressed turns celadon so she can see it. Digits are plain white keys.
        if ["÷", "×", "−", "+"].contains(key) { return op == key && fresh ? (Color.celadon, Color.jadeInk) : (Color.jade, .white) }
        if ["C", "⌫", "%", "±"].contains(key) { return (Color.celadon, Color.jadeInk) }
        return (Color.white, Color.ink)
    }

    private func spoken(_ key: String) -> String {
        ["C": "清除", "⌫": "删一个", "%": "百分比", "÷": "除", "×": "乘", "−": "减", "+": "加", "=": "等于", ".": "点", "±": "正数负数切换"][key] ?? key
    }

    private var value: Double { Double(shown) ?? 0 }

    private func text(_ number: Double) -> String {
        guard number.isFinite else { return "—" }
        if number == number.rounded(), abs(number) < 1e12 { return String(Int64(number)) }
        var out = String(format: "%.8f", number)
        while out.hasSuffix("0") { out.removeLast() }
        if out.hasSuffix(".") { out.removeLast() }
        return out
    }

    private func work(_ a: Double, _ sign: String, _ b: Double) -> Double {
        switch sign {
        case "+": a + b
        case "−": a - b
        case "×": a * b
        default: b == 0 ? .nan : a / b
        }
    }

    private func press(_ key: String) {
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        switch key {
        case "C":
            shown = "0"; line = ""; stored = nil; op = nil; fresh = true
        case "⌫":
            guard !fresh else { return }
            shown.removeLast()
            if shown.isEmpty || shown == "-" { shown = "0"; fresh = true }
        case "%":
            // "80 + 15 %" is fifteen percent of 80, as on any calculator
            let part = (op == "+" || op == "−") && stored != nil ? (stored ?? 0) * value / 100 : value / 100
            shown = text(part); fresh = false
        case "÷", "×", "−", "+":
            if let sign = op, let first = stored, !fresh { shown = text(work(first, sign, value)) }
            stored = Double(shown); op = key; fresh = true
            line = text(stored ?? 0) + " " + key
        case "=":
            guard let sign = op, let first = stored else { return }
            let result = work(first, sign, value)
            line = text(first) + " " + sign + " " + text(value) + " ="
            shown = text(result); stored = nil; op = nil; fresh = true
            if result.isFinite { answered(shown) }
        case "±":
            // plus or minus: "-5", or a minus sign first for a new negative number
            if shown.hasPrefix("-") { shown.removeFirst(); if shown.isEmpty || shown == "0" { shown = "0"; fresh = true } }
            else if shown == "0" || (fresh && op != nil) { shown = "-0"; fresh = false }
            else { shown = "-" + shown }
        case ".":
            if fresh { shown = "0."; fresh = false } else if !shown.contains(".") { shown += "." }
        default:
            if shown == "-0" { shown = "-" + key; fresh = false }
            else if fresh || shown == "0" { shown = key; fresh = false }
            else if shown.count < 12 { shown += key }
        }
    }
}
