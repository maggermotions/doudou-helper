import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// 都都 on his cloud, floating slowly and blinking now and then.
struct LivelyGoat: View {
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var up = false
    @State private var blink = false

    var body: some View {
        Image("GoatOnCloud")
            .resizable()
            .scaledToFit()
            .overlay { if blink { Image("GoatBlink").resizable().scaledToFit() } }
            .offset(y: up ? -4 : 2)
            .accessibilityHidden(true)
            .task {
                guard !still else { return }
                withAnimation(.easeInOut(duration: 2.8).repeatForever(autoreverses: true)) { up = true }
                while !Task.isCancelled {
                    try? await Task.sleep(for: .seconds(Double.random(in: 3...6)))
                    blink = true
                    try? await Task.sleep(for: .seconds(0.16))
                    blink = false
                }
            }
    }
}

/// Two small happy hops when she finishes something.
struct Hop: ViewModifier {
    let when: Date?
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var hops = 0
    private let steps: [Int] = [0, 1, 2, 3]          // rest, hop, land, hop

    func body(content: Content) -> some View {
        content
            .phaseAnimator(steps, trigger: hops) { goat, step in
                goat
                    .rotationEffect(.degrees(step == 1 ? -6 : step == 3 ? 6 : 0), anchor: .bottom)
                    .offset(y: step == 1 ? -9 : step == 3 ? -7 : 0)
            } animation: { step in
                step == 1 || step == 3 ? .easeOut(duration: 0.18) : .easeIn(duration: 0.16)
            }
            .onChange(of: when) { hop() }
            .onAppear { hop() }          // the screen that shows him may open just after it
    }

    private func hop() {
        guard !still, let when, Date().timeIntervalSince(when) < 1.5 else { return }
        hops += 1
    }
}

/// 11 PM to 6 AM: 都都 asleep on his cloud. He breathes slowly, little z's float up, and now and then he peeks.
/// Everything still works; pressing the red button wakes him straight into listening.
struct SleepingGoat: View {
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var breathe = false
    @State private var peek = false
    @State private var floating = false

    static func asleep(at date: Date = Date()) -> Bool {
        let hour = Calendar.current.component(.hour, from: date)
        return hour >= 23 || hour < 6
    }

    var body: some View {
        Image(peek ? "GoatSleepHalf" : "GoatSleepShut")
            .resizable()
            .scaledToFit()
            .scaleEffect(x: breathe ? 0.997 : 1, y: breathe ? 1.012 : 1, anchor: .bottom)
            .overlay(alignment: .topTrailing) {
                if !still {
                    ZStack {
                        ForEach(0..<3, id: \.self) { k in
                            Text("z").font(.system(size: 18 + CGFloat(k) * 6, weight: .heavy, design: .rounded))
                                .foregroundStyle(Color(hex: 0x7860B2))
                                .offset(x: CGFloat(k) * 14 + (floating ? 10 : 0), y: -CGFloat(k) * 22 - (floating ? 26 : 0))
                                .opacity(floating ? 0 : 0.85)
                                .animation(.easeOut(duration: 3).repeatForever(autoreverses: false).delay(Double(k)), value: floating)
                        }
                    }
                    .padding(.trailing, 70)
                    .padding(.top, 30)
                }
            }
            .accessibilityHidden(true)
            .task {
                guard !still else { return }
                withAnimation(.easeInOut(duration: 1.5).repeatForever(autoreverses: true)) { breathe = true }
                floating = true
                while !Task.isCancelled {
                    try? await Task.sleep(for: .seconds(Double.random(in: 7...12)))
                    withAnimation(.easeInOut(duration: 0.3)) { peek = true }
                    try? await Task.sleep(for: .seconds(1.2))
                    withAnimation(.easeInOut(duration: 0.3)) { peek = false }
                }
            }
    }
}
