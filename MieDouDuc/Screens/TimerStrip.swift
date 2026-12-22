import SwiftUI

/// Every timer that is running, at the top of every screen: what's left, and buttons to pause and to cancel.
struct TimerStrip: View {
    let english: Bool
    @EnvironmentObject private var store: Store
    @EnvironmentObject private var assistant: Assistant

    private var running: [SavedAlarm] {
        store.alarms.filter { $0.counting }.sorted { ($0.at ?? .distantFuture) < ($1.at ?? .distantFuture) }
    }

    var body: some View {
        if !running.isEmpty {
            VStack(spacing: D.Space.gap) {
                ForEach(running.prefix(3)) { alarm in row(alarm) }
            }
            .padding(.top, D.Space.gap)
        }
    }

    private func row(_ alarm: SavedAlarm) -> some View {
        TimelineView(.periodic(from: .now, by: 1)) { moment in
            let paused = alarm.pausedLeft != nil
            let left = max(0, (alarm.pausedLeft ?? (alarm.at ?? .now).timeIntervalSince(moment.date)).rounded(.up))
            HStack(spacing: D.Space.gap) {
                ZStack {
                    Circle().stroke(Color.jade.opacity(0.2), lineWidth: 5)
                    Circle().trim(from: 0, to: min(1, left / max(1, alarm.timer ?? 1)))
                        .stroke(Color.jade, style: StrokeStyle(lineWidth: 5, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                    Image(systemName: "timer").sized(17, .bold).foregroundStyle(Color.jade)
                }
                .frame(width: 38, height: 38)
                .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 0) {
                    Text(left > 0 ? clock(left) : "时间到了").sized(D.Text.talk, .semibold).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6).opacity(paused ? 0.6 : 1)
                    if !alarm.label.isEmpty { Text(alarm.label.simplified).sized(D.Text.body).lineLimit(1) }
                }
                Spacer(minLength: 0)
                button(paused ? "继续" : "暂停", paused ? "Resume" : "Pause", Color.jade) { assistant.toggleTimer(alarm) }
                button("取消", "Cancel", .white) { assistant.stopTimer(alarm) }
            }
            .padding(.horizontal, D.Space.edge)
            .padding(.vertical, D.Space.gap)
            .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1.5))
            .onChange(of: left) { if left == 0 { store.dropPastAlarms() } }
        }
    }

    private func button(_ words: String, _ meaning: String, _ color: Color, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 0) {
                Text(words).sized(D.Text.note, .semibold).lineLimit(1).minimumScaleFactor(0.7)
                if english { Text(meaning).sized(D.Text.small).lineLimit(1).minimumScaleFactor(0.7) }
            }
            .foregroundStyle(color == .white ? D.quietInk : .white)
            .frame(width: 66)
            .frame(minHeight: D.Tap.button)
            .background(color, in: RoundedRectangle(cornerRadius: D.Radius.chip))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(color == .white ? Color.jade : color, lineWidth: 1))
            .contentShape(Rectangle())
        }
        .buttonStyle(SoftPress())
    }

    /// 12:05, or 1:30:00 for more than an hour.
    private func clock(_ seconds: TimeInterval) -> String {
        let all = Int(seconds), hours = all / 3600, minutes = all % 3600 / 60, rest = all % 60
        return hours > 0 ? String(format: "%d:%02d:%02d", hours, minutes, rest) : String(format: "%d:%02d", minutes, rest)
    }
}
