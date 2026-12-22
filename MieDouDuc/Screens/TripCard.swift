import SwiftUI

/// The whole way as a list, with the step she is on lit up. Pressing a step says it.
struct TripCard: View {
    let trip: Trip
    let now: Int
    let english: Bool
    let press: (TripStep) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Label(trip.to, systemImage: "mappin.and.ellipse").sized(D.Text.note, .semibold).lineLimit(2)
                .accessibilityLabel("目的地：" + trip.to)
            VStack(spacing: 0) {
                ForEach(trip.steps) { step in
                    Button { press(step) } label: { row(step) }.buttonStyle(RowPress())
                        .accessibilityAddTraits(step.id == now ? .isSelected : [])
                    if step.id != trip.steps.last?.id { Rectangle().fill(Color.divider).frame(height: 1).padding(.leading, 74) }
                }
            }
            .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
            .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)          // soft shadow, no outline (v9)
        }
    }

    private func row(_ step: TripStep) -> some View {
        HStack(alignment: .top, spacing: D.Space.inset) {
            sign(step)
            VStack(alignment: .leading, spacing: D.Space.line) {
                Text(step.show.simplified).sized(D.Text.body, step.id == now ? .semibold : .regular).lineSpacing(3)
                if !step.time.isEmpty && !step.line.isEmpty { Text("大约 " + step.time.simplified + " 开").sized(D.Text.small).opacity(0.8) }
                if english { Text(step.english).sized(D.Text.small).opacity(0.8) }
            }
            .multilineTextAlignment(.leading)
            Spacer(minLength: 0)
        }
        .opacity(step.id < now ? 0.55 : 1)          // already done
        .padding(.horizontal, D.Space.inset)
        .padding(.vertical, D.Space.inset)
        .frame(minHeight: D.Tap.row)
        .background { Rectangle().fill(step.id == now ? Color(hex: 0xFDEBD0) : Color.clear) }
        .contentShape(Rectangle())
    }

    /// A subway line looks like its sign in the station: a colored circle with the number or letter.
    @ViewBuilder private func sign(_ step: TripStep) -> some View {
        if step.line.isEmpty {
            Image(systemName: step.icon).sized(D.Icon.regular, .medium).foregroundStyle(Color.jade)          // icons are never red
                .frame(width: 48, height: 44)
        } else {
            let number = UInt32(step.color, radix: 16) ?? 0x24527E
            let bright = Double((number >> 16) & 255) * 0.30 + Double((number >> 8) & 255) * 0.59 + Double(number & 255) * 0.11
            Text(step.line).sized(step.line.count > 2 ? 15 : D.Text.body, .semibold).lineLimit(1).minimumScaleFactor(0.6)
                .foregroundStyle(bright > 165 ? Color.black : Color.white)
                .padding(.horizontal, D.Space.inline)
                .frame(width: step.line.count > 2 ? 48 : 44, height: step.line.count > 2 ? 32 : 44)
                .background(Color(hex: number), in: RoundedRectangle(cornerRadius: D.Radius.box))
                .frame(width: 48)
        }
    }
}
