import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// The v9 button look, flat: yes is solid jade, 📞 solid red, his answers soft celadon with a jade line, a way out (Google) white with the same line.
/// No gradient and no inner white border.
struct ButtonPaper: View {
    let rank: ButtonFace.Rank

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: DouDouTheme.cornerRadius)
        shape.fill(fill).overlay { shape.strokeBorder(line, lineWidth: 1) }
            .shadow(color: rank == .primary ? DouDouTheme.buttonShadow : .clear, radius: D.Shadow.buttonRadius, x: 0, y: D.Shadow.buttonY)          // solid jade answers are raised; the rest are flat
    }

    private var fill: Color {
        switch rank {
        case .primary: DouDouTheme.jade
        case .emergency: DouDouTheme.ring
        case .normal: DouDouTheme.celadon
        case .wayOut: .white
        }
    }

    private var line: Color {
        switch rank {
        case .primary: DouDouTheme.jade
        case .emergency: DouDouTheme.ring
        case .normal, .wayOut: DouDouTheme.jade
        }
    }
}

/// How an answer button looks, from the little sign its label starts with.
struct ButtonFace {
    enum Rank { case primary, emergency, normal, wayOut }

    var words: String
    var icon = ""
    var mark = DouDouTheme.jade
    var circle = Color.white
    var rank = Rank.normal
    var google = false           // its own logo instead of an icon
    var filled: Bool { rank == .primary || rank == .emergency }

    init(_ label: String) {
        words = label
        google = label.contains("Google")
        if google || label.contains("不用提醒") || label.contains("都不是") { rank = .wayOut }
        // One icon disc for everything: a jade mark on white (the 📞 call button: a red mark on white).
        let signs: [(String, String)] = [
            ("✓", "checkmark"), ("✗", "xmark"), ("📞", "phone.fill"),
            ("🔍", "magnifyingglass"), ("📍", "mappin.and.ellipse"), ("🗺️", "map.fill"), ("🚏", "bus"), ("🚌", "bus.fill"), ("🚗", "car.fill"), ("🚶", "figure.walk"), ("👤", "person.crop.circle"), ("🚕", "car.side.fill"), ("🔄", "arrow.left.arrow.right"),
            ("📋", "checklist"), ("🔖", "bookmark.fill"), ("＋", "plus"), ("▶", "play.fill"), ("📷", "camera.fill"), ("👂", "ear"), ("🔁", "arrow.counterclockwise"),
            ("⚙️", "gearshape.fill"), ("🎤", "mic.fill"), ("❓", "questionmark"), ("💬", "bubble.left.and.bubble.right.fill"), ("🏥", "cross.case.fill"), ("☎️", "phone.fill"), ("↩️", "arrow.uturn.backward"),
            ("⏰", "alarm.fill"), ("☀️", "sun.max.fill"), ("🌙", "moon.fill")
        ]
        for (sign, name) in signs where label.hasPrefix(sign) || label.hasSuffix(sign) {
            words = label.replacingOccurrences(of: sign, with: "").trimmingCharacters(in: .whitespaces)
            icon = name
            if sign == "✓" { rank = .primary }
            if sign == "📞" { rank = .emergency; mark = DouDouTheme.ring }
            break
        }
    }
}

/// Every answer button gets darker under her finger. It never shrinks.
struct SoftPress: ButtonStyle {
    @Environment(\.isEnabled) private var enabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(enabled ? 1 : D.disabled)          // a button that can't be used yet looks faded
            .brightness(configuration.isPressed ? -0.12 : 0)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

/// A tab under her finger: its own square fills a little darker, no shrinking and no dimming, so it never leaves its place in the strip.
struct TabPress: ButtonStyle {
    let chosen: Bool
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .overlay { Rectangle().fill(Color.jadeInk.opacity(configuration.isPressed && !chosen ? 0.12 : 0)) }
            .animation(configuration.isPressed ? nil : .easeOut(duration: 0.25), value: configuration.isPressed)
    }
}

/// The row lights up under her finger.
struct RowPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            // Like iPhone's own lists: the whole row, edge to edge, fills while pressed; the card's rounded corners clip it.
            .background { Rectangle().fill(Color.celadon).opacity(configuration.isPressed ? 1 : 0) }          // an explicit rectangle: the row's full width and height, never a rounded shape; the box clips the corners
            .animation(configuration.isPressed ? nil : .easeOut(duration: 0.25), value: configuration.isPressed)          // on at once, fades out like iOS
    }
}

/// The red of the big buttons: red porcelain, with the same white inner line and soft shadow as the home buttons.
struct Lacquer: View {
    let dark: Bool          // while he listens

    private var reds: [Color] {
        dark ? [Color(hex: 0xA43029), Color(hex: 0x8F211C), Color(hex: 0x701512)] : [Color(hex: 0xEA6354), Color(hex: 0xD8443A), Color(hex: 0xC2322A)]
    }

    var body: some View {
        Capsule()
            .fill(LinearGradient(colors: reds, startPoint: .top, endPoint: .bottom))
            .overlay(Capsule().stroke(Color.white.opacity(0.45), lineWidth: 3).padding(2.5))
            .overlay(Capsule().stroke(Color(hex: 0xB5342B), lineWidth: 1))
            .background(Capsule().fill(Color.deepRed).shadow(color: Color(hex: 0xA8281F).opacity(0.38), radius: 8, y: 6))  // one-off: talk button depth
    }
}

/// Pressed: the talk button gets 10 % darker. It never shrinks.
struct TalkPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.brightness(configuration.isPressed ? -0.10 : 0)
    }
}

/// The v9 talk bar: a red capsule, 80 pt tall (see STYLE.md). One tap to talk; it also shows listening, thinking and the voice bars.
struct TalkBar: View {
    let phase: Assistant.Phase
    var opening = false         // the microphone isn't ready yet
    let needsTap: Bool
    let english: Bool
    let inviting: Bool          // on the home screen: breathe a little, to say press me
    var translating = false     // what she says is put into English
    var reminding = false       // quiet for a while: is she finished?
    var level: MicLevel?        // in a conversation the sign on the button moves with her voice
    let press: () -> Void
    @Environment(\.accessibilityReduceMotion) private var still

    private var listening: Bool { phase == .listening }
    private var busy: Bool { phase == .thinking && !opening }          // pressing does nothing now, so it doesn't look pressable; the mic opening stays red: it is about to be her turn

    var body: some View {
        Button(action: press) {
            HStack(spacing: D.Space.edge) {
                if listening, let level {
                    VoiceBars(level: level, white: true).scaleEffect(0.42).frame(width: 72, height: 40)
                } else {
                    Image(systemName: busy ? "hourglass" : listening ? (needsTap ? "stop.fill" : "waveform") : "mic.fill")
                        .sized(D.Icon.large, .medium)          // no shadow on the mic: the button has depth, its words and icon don't
                }
                VStack(spacing: 0) {
                    Text(caption.0).sized(D.Text.talkButton, .bold).lineLimit(1).minimumScaleFactor(0.5)
                    if english { Text(caption.1).sized(D.Text.small).lineLimit(1).minimumScaleFactor(0.6) }
                }
                .layoutPriority(1)
            }
            .padding(.horizontal, D.Space.edge)          // the words always stay inside the button
            .foregroundStyle(busy ? Color.deepRed : .white)
            .frame(maxWidth: .infinity, minHeight: D.Tap.talk)
            .background { if busy { Capsule().fill(Color(hex: 0xF3DDD6)) } else { Lacquer(dark: listening) } }
            .background { if inviting && phase == .idle && !still { Breath() } }
            .contentShape(Capsule())
        }
        .buttonStyle(TalkPress())
    }

    private var caption: (String, String) {
        switch phase {
        case .listening: reminding ? ("说完了吗？", "Finished?") : needsTap ? ("说完按一下", "Tap when finished") : ("请说，我在听", "Go ahead, I'm listening")
        case .thinking: opening ? ("等一下，就可以说", "One moment, then speak") : ("等一等…", "One moment…")
        case .idle, .speaking: translating ? ("说中文，我翻译", "Speak Chinese, he translates") : ("按一下，说话", "Tap and speak")
        }
    }
}
