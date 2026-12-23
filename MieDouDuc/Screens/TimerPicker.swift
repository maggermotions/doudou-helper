import SwiftUI

/// Wheels for hours, minutes and seconds, like the Clock app, and one big button.
struct TimerPicker: View {
    let english: Bool
    let presets: [(String, String)]          // what she sees, what is said when it is pressed
    let preset: ((String, String)) -> Void
    let start: (Int) -> Void
    @State private var hours = 0
    @State private var minutes = 10
    @State private var seconds = 0

    private var total: Int { hours * 3600 + minutes * 60 + seconds }

    var body: some View {
        VStack(spacing: D.Space.gap) {
            HStack(spacing: 0) {
                wheel($hours, 0..<24, "小时", "hours")
                wheel($minutes, 0..<60, "分钟", "min")
                wheel($seconds, 0..<60, "秒", "sec")
            }
            if !presets.isEmpty {
                HStack(spacing: D.Space.gap) {
                    ForEach(presets.indices, id: \.self) { i in
                        DouDouChip(title: presets[i].0, isChosen: false) { preset(presets[i]) }
                    }
                }
            }
            DouDouButton(look: .main, title: "开始计时", meaning: english ? "Start" : nil) { start(total) }
            .disabled(total == 0)
        }
        .padding(D.Space.inset)
        .card()
    }

    private func wheel(_ value: Binding<Int>, _ range: Range<Int>, _ name: String, _ meaning: String) -> some View {
        VStack(spacing: 0) {
            Text(name).sized(D.Text.note, .semibold)
            if english { Text(meaning).sized(D.Text.small) }
            BigWheel(labels: range.map(String.init), selection: Binding(get: { value.wrappedValue - range.lowerBound }, set: { value.wrappedValue = $0 + range.lowerBound }))
                .frame(height: 160)
        }
        .frame(maxWidth: .infinity)
    }
}
