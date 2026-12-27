import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// What a button is for. Its colours come from this, never from the screen.
enum ButtonLook {
    case main          // the one thing to do on a screen: solid jade, white words
    case other         // everything else, Google included: pale jade, jade-ink words (cancel is `CancelButton`)
    case delete        // the Delete in a "delete this?" question: pale jade, quiet ink words
    case emergency     // 911 and 988 only: red
}

/// Every button's fill, words and states. Flat: no outline and no shadow. The label brings only its words, icon and size.
struct ButtonFill: ButtonStyle {
    let look: ButtonLook
    var round = false          // the send arrow
    @Environment(\.isEnabled) private var enabled

    init(_ look: ButtonLook, round: Bool = false) {
        self.look = look
        self.round = round
    }

    func makeBody(configuration: Configuration) -> some View {
        let shape = round ? AnyShape(Circle()) : AnyShape(RoundedRectangle(cornerRadius: D.Radius.box))
        configuration.label
            .foregroundStyle(words)
            .background(fill(pressed: configuration.isPressed), in: shape)
            .contentShape(shape)
            .opacity(enabled || look != .main ? 1 : D.disabled)
    }

    private func fill(pressed: Bool) -> Color {
        switch look {
        case .main: return pressed ? DouDouTheme.jadeInk : DouDouTheme.jade
        case .other, .delete: return !enabled ? DouDouTheme.offFill : pressed ? DouDouTheme.celadon : DouDouTheme.paleJade
        case .emergency: return pressed ? DouDouTheme.deepRed : DouDouTheme.ring
        }
    }

    private var words: Color {
        switch look {
        case .main, .emergency: return .white
        case .other: return enabled ? DouDouTheme.jadeInk : DouDouTheme.offWords
        case .delete: return enabled ? DouDouTheme.quietInk : DouDouTheme.offWords
        }
    }
}

/// Words with no box (Delete, see others): a pale jade box shows only under her finger.
struct QuietPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        let shape = RoundedRectangle(cornerRadius: D.Radius.box)
        configuration.label
            .background(configuration.isPressed ? DouDouTheme.paleJade : Color.clear, in: shape)
            .contentShape(shape)
    }
}

/// The way out of anything she opens: ✕ and 取消 with no box, directly under the main button. It changes nothing.
struct CancelButton: View {
    let english: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: 0) {
                HStack(spacing: D.Space.inline) {
                    Image(systemName: "xmark").accessibilityHidden(true)
                    Text("取消")
                }
                .sized(D.Text.body, .semibold)
                if english { Text("Cancel").sized(D.Text.small) }
            }
            .foregroundStyle(Color.jade)
            .frame(maxWidth: .infinity, minHeight: D.Tap.min)
        }
        .buttonStyle(QuietPress())
    }
}

/// Add something: a ring with a plus (a bare ＋ reads as 十), and only the noun: 闹钟, 药, 提醒. VoiceOver says the whole phrase.
/// Main on a list where adding is the main thing; other where something else is.
struct AddButton: View {
    let noun: String
    var meaning: String? = nil          // the small English line (EN toggle on)
    let spoken: String                  // 加闹钟
    var look = ButtonLook.main
    var fillsWidth = false
    let action: () -> Void

    var body: some View {
        DouDouButton(look: look, title: noun, glyph: .system("plus.circle"), meaning: meaning, fillsWidth: fillsWidth, spoken: spoken, action: action)
    }
}

/// How an answer button looks, from the little sign its label starts with.
struct ButtonFace {
    var words: String
    var icon = ""
    var mark = DouDouTheme.jade
    var circle = Color.white
    var look = ButtonLook.main          // every answer that does something is dark jade; only a way out is pale
    var google = false           // its own logo instead of an icon
    var suggested = false        // ✓ or 📞: the one DouDou suggests
    /// The one DouDou suggests. It gets a row of its own.
    var leads: Bool { suggested || look == .emergency }

    /// The way out of a question (no, neither, not now): pale, so yes and no never look alike.
    static let wayOut = ["不要", "唔要", "不用", "唔使", "都不是", "都唔系", "以后都", "不对", "唔啱", "算了"]

    init(_ label: String) {
        words = label
        google = label.contains("Google")
        // One icon disc for everything: a jade mark on white (911 and 988: a red mark on white).
        let signs: [(String, String)] = [
            ("✓", "checkmark"), ("✗", "xmark"), ("📞", "phone.fill"),
            ("🔍", "magnifyingglass"), ("📍", "mappin.and.ellipse"), ("🗺️", "map.fill"), ("🚏", "bus"), ("🚌", "bus.fill"), ("🚗", "car.fill"), ("🚶", "figure.walk"), ("👤", "person.crop.circle"), ("🚕", "car.side.fill"), ("🔄", "arrow.left.arrow.right"),
            ("📋", "checklist"), ("🔖", "bookmark.fill"), ("＋", "plus.circle"), ("▶", "play.fill"), ("📷", "camera.fill"), ("🖼️", "photo.fill"), ("👂", "ear"), ("🔁", "arrow.counterclockwise"),
            ("⚙️", "gearshape.fill"), ("🎤", "mic.fill"), ("❓", "questionmark"), ("💬", "bubble.left.and.bubble.right.fill"), ("🏥", "cross.case.fill"), ("☎️", "phone.fill"), ("↩️", "arrow.uturn.backward"),
            ("⏰", "alarm.fill"), ("☀️", "sun.max.fill"), ("🌙", "moon.fill")
        ]
        for (sign, name) in signs where label.hasPrefix(sign) || label.hasSuffix(sign) {
            words = label.replacingOccurrences(of: sign, with: "").trimmingCharacters(in: .whitespaces)
            icon = name
            if sign == "✓" { suggested = true }
            if sign == "✗" { look = .other }
            if sign == "＋" { circle = .clear; mark = .white }          // the ring is its own circle, white on the dark button
            if sign == "📞" {
                // Red is for real emergencies. Calling her daughter is the main jade button.
                let urgent = words.contains("911") || words.contains("988")
                look = urgent ? .emergency : .main
                suggested = true
                if urgent { mark = DouDouTheme.ring }
            }
            break
        }
        if Self.wayOut.contains(where: { words.hasPrefix($0) }) { look = .other }
    }
}

/// Anything pressable that is not a button, chip or list row (a picture, a key, a person) gets darker under her finger. It never shrinks.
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
