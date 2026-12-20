import ActivityKit
import AlarmKit
import AppIntents
import SwiftUI
import UIKit
import WidgetKit

@main
struct TimerOnLockScreenBundle: WidgetBundle {
    var body: some Widget { TimerOnLockScreen() }
}

/// The countdown on the lock screen and at the top of the iPhone, with pause and cancel.
struct TimerOnLockScreen: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: AlarmAttributes<HelperAlarmInfo>.self) { context in
            LockScreenCard(state: context.state, name: context.attributes.metadata?.label ?? "")
                .activityBackgroundTint(Color(red: 1.00, green: 0.95, blue: 0.85))
                .activitySystemActionForegroundColor(Paint.red)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Face(size: 52).padding(.leading, D.Space.inline)
                }
                DynamicIslandExpandedRegion(.center) {
                    TimeLeft(mode: context.state.mode)
                        .font(.system(size: 40, weight: .heavy, design: .rounded))
                        .multilineTextAlignment(.center)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    TimerButtons(state: context.state, dark: true).padding(.trailing, D.Space.inline)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    TimeBar(mode: context.state.mode).padding(.horizontal, 6)
                }
            } compactLeading: {
                Face(size: 24)
            } compactTrailing: {
                TimeLeft(mode: context.state.mode).font(.system(size: 15, weight: .bold)).foregroundStyle(Paint.gold).frame(maxWidth: 56)
            } minimal: {
                Image(systemName: "timer").foregroundStyle(Paint.gold)
            }
        }
    }
}

enum Paint {
    static let ink = Color(red: 0.26, green: 0.13, blue: 0.08)
    static let red = Color(red: 0.71, green: 0.18, blue: 0.15)
    static let gold = Color(red: 0.91, green: 0.69, blue: 0.34)
    static let jade = Color(red: 0.02, green: 0.42, blue: 0.36)
}

/// 都都 in a gold ring, the time big in red, a bar that runs out, and his clouds behind it.
struct LockScreenCard: View {
    let state: AlarmPresentationState
    let name: String

    private var title: String {
        if case .paused = state.mode { return "暂停了" }
        return name.isEmpty ? "都都帮你计时" : name
    }

    var body: some View {
        VStack(spacing: 10) {
            HStack(spacing: D.Space.inset) {
                Face(size: 62)
                VStack(alignment: .leading, spacing: 0) {
                    Text(title).font(.system(size: 17, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.8)
                    TimeLeft(mode: state.mode)
                        .font(.system(size: 46, weight: .heavy, design: .rounded))
                        .foregroundStyle(Paint.red)
                        .minimumScaleFactor(0.5)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                TimerButtons(state: state, dark: false)
            }
            TimeBar(mode: state.mode)
        }
        .foregroundStyle(Paint.ink)
        .padding(.horizontal, D.Space.edge)
        .padding(.top, 14)
        .padding(.bottom, D.Space.edge)
        .background {
            ZStack(alignment: .bottom) {
                LinearGradient(colors: [Color(red: 1.00, green: 0.98, blue: 0.93), Color(red: 0.99, green: 0.90, blue: 0.80)], startPoint: .topLeading, endPoint: .bottomTrailing)
                Clouds().fill(Color.white.opacity(0.65)).frame(height: 62)
            }
        }
    }
}

/// Soft round clouds along the bottom edge.
struct Clouds: Shape {
    func path(in box: CGRect) -> Path {
        var p = Path()
        for (x, y, r) in [(0.02, 0.85, 0.50), (0.16, 1.00, 0.46), (0.33, 1.08, 0.38), (0.60, 1.10, 0.40), (0.76, 0.92, 0.52), (0.91, 0.72, 0.62), (1.03, 0.95, 0.60)] as [(CGFloat, CGFloat, CGFloat)] {
            let size = r * box.height
            p.addEllipse(in: CGRect(x: box.minX + x * box.width - size, y: box.minY + y * box.height - size, width: size * 2, height: size * 2))
        }
        return p
    }
}

struct Face: View {
    let size: CGFloat

    var body: some View {
        Group {
            if let picture = UIImage(named: "DouDouFace") {
                Image(uiImage: picture).resizable().scaledToFill()
            } else {
                Image(systemName: "timer").font(.system(size: size * 0.5, weight: .bold)).foregroundStyle(Paint.red)
            }
        }
        .frame(width: size, height: size)
        .background(Color.white)
        .clipShape(Circle())
        .overlay(Circle().strokeBorder(Paint.gold, lineWidth: size > 40 ? 2.5 : 1))
        .accessibilityHidden(true)
    }
}

/// How much is left, running out by itself. It stands still while paused.
struct TimeBar: View {
    let mode: AlarmPresentationState.Mode

    var body: some View {
        switch mode {
        case .countdown(let running):
            ProgressView(timerInterval: running.fireDate.addingTimeInterval(-max(1, running.totalCountdownDuration))...running.fireDate, countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }
                .progressViewStyle(.linear).tint(Paint.red)
        case .paused(let stopped):
            ProgressView(value: min(1, max(0, 1 - stopped.previouslyElapsedDuration / max(1, stopped.totalCountdownDuration))))
                .progressViewStyle(.linear).tint(Paint.gold)
        default:
            EmptyView()
        }
    }
}

/// 12:05, counting down by itself.
struct TimeLeft: View {
    let mode: AlarmPresentationState.Mode

    var body: some View {
        switch mode {
        case .countdown(let running):
            Text(timerInterval: Date.now...max(Date.now, running.fireDate), countsDown: true).monospacedDigit().lineLimit(1)
        case .paused(let stopped):
            let left = max(0, Int(stopped.totalCountdownDuration - stopped.previouslyElapsedDuration))
            Text(left >= 3600 ? String(format: "%d:%02d:%02d", left / 3600, left % 3600 / 60, left % 60) : String(format: "%d:%02d", left / 60, left % 60))
                .monospacedDigit().lineLimit(1).opacity(0.6)
        default:
            Text("时间到了").lineLimit(1)
        }
    }
}

/// Two round buttons with their names under them.
struct TimerButtons: View {
    let state: AlarmPresentationState
    let dark: Bool             // on the black top of the iPhone

    private var paused: Bool {
        if case .paused = state.mode { return true }
        return false
    }

    private var counting: Bool {
        if case .countdown = state.mode { return true }
        return false
    }

    var body: some View {
        HStack(spacing: 10) {
            if paused {
                Button(intent: ResumeTimerIntent(state.alarmID)) { face("继续", "play.fill", .white, Paint.jade) }
            } else if counting {
                Button(intent: PauseTimerIntent(state.alarmID)) { face("暂停", "pause.fill", .white, Paint.jade) }
            }
            if paused || counting {
                Button(intent: CancelTimerIntent(state.alarmID)) { face("取消", "xmark", Paint.red, .white) }
            }
        }
        .buttonStyle(.plain)
    }

    private func face(_ words: String, _ icon: String, _ mark: Color, _ fill: Color) -> some View {
        VStack(spacing: 3) {
            Image(systemName: icon).font(.system(size: 20, weight: .heavy)).foregroundStyle(mark)
                .frame(width: dark ? 44 : 50, height: dark ? 44 : 50)
                .background(fill, in: Circle())
                .overlay(Circle().strokeBorder(fill == .white ? Paint.red.opacity(0.45) : Color.white.opacity(0.5), lineWidth: 1.5))
                .shadow(color: .black.opacity(dark ? 0 : 0.14), radius: 3, y: 2)
            Text(words).font(.system(size: 15, weight: .bold)).foregroundStyle(dark ? Color.white : Paint.ink)
        }
        .contentShape(Rectangle())
    }
}
