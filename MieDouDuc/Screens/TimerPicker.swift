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
                        Button { preset(presets[i]) } label: {
                            Text(presets[i].0).sized(D.Text.note, .semibold).lineLimit(1).minimumScaleFactor(0.7)
                                .foregroundStyle(Color.ink)
                                .frame(maxWidth: .infinity, minHeight: D.Tap.min)
                                .background(.chip, in: RoundedRectangle(cornerRadius: D.Radius.chip))
                                .contentShape(RoundedRectangle(cornerRadius: D.Radius.chip))
                        }
                        .buttonStyle(SoftPress())
                    }
                }
            }
            Button { start(total) } label: {
                VStack(spacing: 0) {
                    Text("开始计时").sized(D.Text.body, .semibold)
                    if english { Text("Start").sized(D.Text.small) }
                }
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                .background { SolidBackground(shape: RoundedRectangle(cornerRadius: D.Radius.box)) }
                .contentShape(Rectangle())
            }
            .buttonStyle(SoftPress())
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
