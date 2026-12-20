import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// Yes is filled green and 911 filled red. His answers are warm porcelain. A way out, such as Google, is plain white.
struct ButtonPaper: View {
    let rank: ButtonFace.Rank

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: D.Radius.box)
        let look = colors
        shape
            .fill(LinearGradient(colors: [Color(hex: look.top), Color(hex: look.bottom)], startPoint: .top, endPoint: .bottom))
            .shadow(color: Color(hex: look.shadow).opacity(rank == .wayOut ? 0.18 : 0.26), radius: rank == .wayOut ? 3 : 5, y: rank == .wayOut ? 2 : 4)
            .overlay { if rank != .wayOut { shape.inset(by: 1).strokeBorder(Color.white.opacity(rank == .normal ? 0.8 : 0.25), lineWidth: 2) } }
            .overlay { shape.strokeBorder(Color(hex: look.edge), lineWidth: 1) }
    }

    private var colors: (top: UInt32, bottom: UInt32, edge: UInt32, shadow: UInt32) {
        switch rank {
        case .primary: (0x24806A, 0x056B5C, 0x04584B, 0x056B5C)
        case .emergency: (0xD8443A, 0xB5342B, 0xA02A22, 0xA8281F)
        case .normal: (0xFFFDF8, 0xFBE8C9, 0x4A8B78, 0x056B5C)
        case .wayOut: (0xFFFFFF, 0xFFFFFF, 0x4A8B78, 0x056B5C)
        }
    }
}

/// How an answer button looks, from the little sign its label starts with.
struct ButtonFace {
    enum Rank { case primary, emergency, normal, wayOut }

    var words: String
    var icon = ""
    var mark = Color(hex: 0xB5342B)
    var circle = Color(hex: 0xF9D5CB)
    var rank = Rank.normal
    var google = false           // its own logo instead of an icon
    var filled: Bool { rank == .primary || rank == .emergency }

    init(_ label: String) {
        words = label
        google = label.contains("Google")
        if google || label.contains("不用提醒") || label.contains("都不是") { rank = .wayOut }
        let blue = (Color(hex: 0x24527E), Color(hex: 0xD3E3F1)), green = (Color(hex: 0x2F6B4F), Color(hex: 0xD5E9DD)), yellow = (Color(hex: 0x7A4A00), Color(hex: 0xFBE0A9))
        let signs: [(String, String, (Color, Color)?)] = [
            ("✓", "checkmark", nil), ("✗", "xmark", nil), ("📞", "phone.fill", nil),
            ("🔍", "magnifyingglass", blue), ("📍", "mappin.and.ellipse", blue), ("🗺️", "map.fill", blue), ("🚏", "bus", blue), ("🚌", "bus.fill", blue), ("🚗", "car.fill", blue), ("🚶", "figure.walk", green), ("👤", "person.crop.circle", blue), ("🚕", "car.side.fill", yellow), ("🔄", "arrow.left.arrow.right", blue),
            ("📋", "checklist", green), ("🔖", "bookmark.fill", yellow), ("＋", "plus", green), ("▶", "play.fill", nil), ("📷", "camera.fill", nil), ("👂", "ear", nil), ("🔁", "arrow.counterclockwise", nil),
            ("⚙️", "gearshape.fill", nil), ("🎤", "mic.fill", nil), ("❓", "questionmark", blue), ("💬", "bubble.left.and.bubble.right.fill", nil), ("🏥", "cross.case.fill", green), ("☎️", "phone.fill", green), ("↩️", "arrow.uturn.backward", blue),
            ("⏰", "alarm.fill", yellow), ("☀️", "sun.max.fill", yellow), ("🌙", "moon.fill", blue)
        ]
        for (sign, name, colors) in signs where label.hasPrefix(sign) || label.hasSuffix(sign) {
            words = label.replacingOccurrences(of: sign, with: "").trimmingCharacters(in: .whitespaces)
            icon = name
            if let colors { (mark, circle) = colors }
            if sign == "✓" {
                rank = .primary
                mark = Color(hex: 0x056B5C)
                circle = .white
            }
            if sign == "📞" {
                rank = .emergency
                circle = .white
            }
            break
        }
    }
}

/// Every answer button gives a little when she presses it.
struct SoftPress: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var still

    @Environment(\.isEnabled) private var enabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(enabled ? 1 : D.disabled)          // a button that can't be used yet looks faded
            .brightness(configuration.isPressed ? -0.07 : 0)
            .scaleEffect(configuration.isPressed && !still ? 0.97 : 1)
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
            .background { Rectangle().fill(Color(hex: 0xE4F1EA)).opacity(configuration.isPressed ? 1 : 0) }          // an explicit rectangle: the row's full width and height, never a rounded shape; the box clips the corners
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
            .background(Capsule().fill(Color.deepRed).shadow(color: Color(hex: 0xA8281F).opacity(0.38), radius: 8, y: 6))
    }
}

/// The v9 talk bar: a red capsule, 88 pt tall (see STYLE.md). One tap to talk; it also shows listening, thinking and the voice bars.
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
                        .font(.system(size: 32, weight: .medium))
                        .shadow(color: busy ? .clear : Color.deepRed.opacity(0.5), radius: 1.5, y: 1)
                }
                VStack(spacing: 0) {
                    Text(caption.0).sized(28, .heavy).lineLimit(1).minimumScaleFactor(0.5)
                    if english { Text(caption.1).sized(17, .semibold).lineLimit(1).minimumScaleFactor(0.6) }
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
        .buttonStyle(.plain)
    }

    private var caption: (String, String) {
        switch phase {
        case .listening: reminding ? ("说完了吗？", "Finished?") : needsTap ? ("说完按一下", "Tap when finished") : ("请说，我在听", "Go ahead, I'm listening")
        case .thinking: opening ? ("等一下，就可以说", "One moment, then speak") : ("等一等…", "One moment…")
        case .idle, .speaking: translating ? ("说中文，我翻译", "Speak Chinese, he translates") : ("按一下，说话", "Tap and speak")
        }
    }
}
