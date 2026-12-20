import SwiftUI

/// Wheels for hours, minutes and seconds, like the Clock app, and one big button.
struct TimerPicker: View {
    let english: Bool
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
            Button { start(total) } label: {
                VStack(spacing: 0) {
                    Text("开始计时").sized(20, .heavy)
                    if english { Text("Start").sized(15) }
                }
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                .background(total == 0 ? Color.jade.opacity(0.4) : Color.jade, in: RoundedRectangle(cornerRadius: D.Radius.box))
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
            Text(name).sized(17, .bold)
            if english { Text(meaning).sized(15) }
            Picker(name, selection: value) {
                ForEach(range, id: \.self) { Text("\($0)").font(.system(size: 28, weight: .bold)).tag($0) }
            }
            .pickerStyle(.wheel)
            .labelsHidden()
            .frame(height: 120)
            .clipped()
        }
        .frame(maxWidth: .infinity)
    }
}
