import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// 都都 on his cloud, floating slowly and blinking now and then. In the evening he relaxes with a straw.
struct LivelyGoat: View {
    static let relaxFrom = 17          // 5 PM: the straw comes out
    static let relaxUntil = 23         // 11 PM: bedtime, SleepingGoat takes over

    static func relaxing(at date: Date = Date()) -> Bool {
        let hour = Calendar.current.component(.hour, from: date)
        return hour >= relaxFrom && hour < relaxUntil
    }

    var relaxing = false
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var up = false
    @State private var blink = false

    var body: some View {
        ZStack {
            if relaxing {
                Image("GoatRelaxCloud").resizable().scaledToFit()          // no blink: GoatBlink only fits GoatOnCloud
                    .padding(.bottom, D.Space.inline * 2)          // room for the bob below, so the cloud is never cut off
            } else {
                Image("GoatOnCloud")
                    .resizable()
                    .scaledToFit()
                    .overlay { if blink { Image("GoatBlink").resizable().scaledToFit() } }
                    .padding(.bottom, D.Space.inline * 2)          // room for the bob below, so the cloud is never cut off
            }
        }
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

extension View {
    /// Another picture in this one's slot for a while, so nothing on the page moves.
    func inSameSlot(_ picture: String, when showing: Bool) -> some View {
        opacity(showing ? 0 : 1)
            .overlay { if showing { Image(picture).resizable().scaledToFit().accessibilityHidden(true) } }
    }
}

/// A thumbs up, with a small hop, right after she makes a new alarm or reminder.
struct ThumbsUpPicture: ViewModifier {
    static let lasts: TimeInterval = 2          // long enough to see, then his usual picture is back
    let when: Date?
    @State private var over: Date?              // the one already shown

    private var left: TimeInterval { when.map { Self.lasts - Date().timeIntervalSince($0) } ?? 0 }

    func body(content: Content) -> some View {
        content
            .inSameSlot("GoatThumbsUp", when: when != over && left > 0)
            .modifier(Hop(when: when))
            .task(id: when) {
                guard left > 0 else { return }
                try? await Task.sleep(for: .seconds(left))
                if !Task.isCancelled { over = when }
            }
    }
}

/// His listening picture dozes on the grass when she has talked for a long time. Only a picture: listening goes on.
struct ListeningGoat: View {
    static let dozesAfter: TimeInterval = 15          // a gentle cue that this turn is getting long
    static let height: CGFloat = 270                  // big DouDou in his glowing rings; one size, so the page doesn't jump
    let aiNote: Bool
    let level: MicLevel
    @State private var long = false

    var body: some View {
        let dozing = long && !aiNote          // the AI armour stays on
        Image(aiNote ? "GoatAI" : "GoatListening")
            .resizable()
            .scaledToFit()
            .frame(height: Self.height)
            .opacity(dozing ? 0 : 1)
            .accessibilityHidden(true)
            .background { VoiceGlow(level: level) }
            .frame(maxWidth: .infinity)
            .overlay { if dozing { Image("GoatDozeGrass").resizable().scaledToFit().accessibilityHidden(true) } }          // a wide picture: the whole row, same height
            .task {          // the view goes when listening ends, so each turn starts awake
                try? await Task.sleep(for: .seconds(Self.dozesAfter))
                if !Task.isCancelled { long = true }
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
            .padding(.bottom, D.Space.inline * 2)          // 8 pt, two steps of 4: the whole picture stays inside its box, clear of the bottom edge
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
