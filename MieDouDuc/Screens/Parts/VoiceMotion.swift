import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// Bars that rise and fall with her voice, so she can see that he hears her.
struct VoiceBars: View {
    @ObservedObject var level: MicLevel
    var white = false
    @Environment(\.accessibilityReduceMotion) private var still
    private let shape: [CGFloat] = [0.45, 0.65, 0.55, 0.85, 0.70, 1.00, 0.75, 0.95, 0.60, 0.70, 0.45]

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: still)) { moment in
            HStack(spacing: D.Space.gap) {
                ForEach(shape.indices, id: \.self) { index in
                    Capsule()
                        .fill(LinearGradient(colors: white ? [.white, .white] : [Color(hex: 0xE39A14), Color.ring], startPoint: .top, endPoint: .bottom))
                        .frame(width: 9, height: height(index, moment.date.timeIntervalSinceReferenceDate))
                }
            }
            .frame(height: 84)
        }
        .accessibilityHidden(true)
    }

    /// A clear, slow wave while it's quiet; tall, quick bars while she talks.
    private func height(_ index: Int, _ time: TimeInterval) -> CGFloat {
        let place = Double(index)
        let slow: CGFloat = still ? 0.6 : CGFloat(0.55 + 0.45 * sin(time * 2.6 + place * 0.75))
        let speed: Double = 7 + place.truncatingRemainder(dividingBy: 3) * 2
        let quick: CGFloat = still ? 0.8 : CGFloat(0.72 + 0.28 * sin(time * speed + place * 1.3))
        let quiet: CGFloat = 12 + 22 * shape[index] * slow
        let loud: CGFloat = 80 * shape[index] * quick
        return quiet + max(0, loud - quiet) * level.now
    }
}

/// Rings that keep spreading out from him, like a ripple: gently while it's quiet, wider and brighter while she talks.
struct VoiceGlow: View {
    @ObservedObject var level: MicLevel
    @Environment(\.accessibilityReduceMotion) private var still
    private let rings = 4

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: still)) { moment in
            ZStack {
                ForEach(0..<rings, id: \.self) { ring in
                    let way = progress(ring, moment.date.timeIntervalSinceReferenceDate)
                    Circle()
                        .stroke(Color(hex: 0xE8AE48).opacity(fade(way)), lineWidth: 3)
                        .frame(width: 200 + way * (130 + 40 * level.now))
                }
                Circle()
                    .fill(RadialGradient(colors: [Color(hex: 0xFBE3A5).opacity(0.8), Color(hex: 0xFBE3A5).opacity(0)], center: .center, startRadius: 20, endRadius: 150))
                    .frame(width: 300)
                    .scaleEffect(1 + level.now * 0.18)
            }
        }
        .accessibilityHidden(true)
    }

    /// 0 close to him, 1 at the outside. One trip takes four seconds.
    private func progress(_ ring: Int, _ time: TimeInterval) -> CGFloat {
        let start = Double(ring) / Double(rings)
        let trip = still ? start : (time / 4 + start).truncatingRemainder(dividingBy: 1)
        return CGFloat(trip)
    }

    /// Comes in softly, goes out softly.
    private func fade(_ way: CGFloat) -> Double {
        let soft = Double(min(1, way * 6) * (1 - way))
        return soft * (0.65 + 0.35 * Double(level.now))
    }
}

/// Three dots that light up in turn, so waiting never looks frozen.
struct WaitingDots: View {
    @Environment(\.accessibilityReduceMotion) private var still

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 20, paused: still)) { moment in
            let time = moment.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.2) / 0.4
            HStack(spacing: D.Space.gap) {
                ForEach(0..<3, id: \.self) { index in
                    Circle().fill(Color.gold).frame(width: 11, height: 11).opacity(still || Int(time) == index ? 1 : 0.3)
                }
            }
        }
        .accessibilityHidden(true)
    }
}

/// "He's thinking", and after a few seconds that he is still at it.
struct WaitLine: View {
    let english: Bool
    @State private var long = false

    var body: some View {
        VStack(spacing: D.Space.inline) {
            Text(long ? "还在找，请再等一下…" : "等一等，都都想一想…").sized(D.Text.body, .semibold)
            if english { Text(long ? "Still looking…" : "One moment, DouDou is thinking…").sized(D.Text.small).foregroundStyle(Color.ink.opacity(0.8)) }
        }
        .task {
            try? await Task.sleep(for: .seconds(5))
            if !Task.isCancelled { long = true }
        }
    }
}

/// A soft red ring that leaves the button every few seconds and fades, then rests. Calm on purpose.
struct Breath: View {
    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30)) { moment in
            let time = moment.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 3.2)
            let way = CGFloat(min(1, time / 1.8))          // 1.8 seconds out, 1.4 at rest
            Capsule()
                .stroke(Color.ring.opacity(0.45 * Double(1 - way)), lineWidth: 5)
                .padding(-14 * way)
        }
        .accessibilityHidden(true)
    }
}
