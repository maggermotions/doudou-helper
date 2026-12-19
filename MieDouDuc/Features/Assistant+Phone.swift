import AVFoundation
import CoreLocation
import MessageUI
import SwiftUI
import UIKit

/// Plain phone things: flashlight, Wi-Fi, a text to family. The magnifier, QR codes and photos have their own full screens.
enum PhoneTool: String, Identifiable {
    case magnifier, qr, photos
    var id: String { rawValue }
}

/// A text ready to send. She sees it in Messages and presses send herself.
struct MessageDraft: Identifiable {
    let id = UUID()
    let phone: String
    let name: String
    let body: String
}

extension Assistant {
    /// Which Wi-Fi step is on screen, so its drawing can show.
    var wifiStep: Int? {
        guard let p = Pending(pending), p.kind == .steps, p.string("id") == "wifi" else { return nil }
        return p.int("i")
    }

    func torch(_ on: Bool) {
        guard let light = AVCaptureDevice.default(for: .video), light.hasTorch else { return }
        do {
            try light.lockForConfiguration()
            if on { try light.setTorchModeOn(level: AVCaptureDevice.maxAvailableTorchLevel) } else { light.torchMode = .off }
            light.unlockForConfiguration()
            torchOn = on
        } catch {}
    }

    /// Apple lets an app open only its own page in Settings. From there it is two presses of ‹ at the top left, then Wi-Fi at the top.
    /// Settings itself, not this app's page in it. Apple has no official link for that, so the unofficial ones are tried first
    /// (fine for an app installed from Xcode; the App Store would refuse them). If iPhone says no, this app's own page opens instead.
    func openWifi() async {
        for link in ["App-Prefs:root=WIFI", "App-Prefs:WIFI", "App-Prefs:"] {
            if let url = URL(string: link), await UIApplication.shared.open(url) { return }
        }
        if let url = URL(string: UIApplication.openSettingsURLString) { _ = await UIApplication.shared.open(url) }
    }

    /// The text she asked for, with where she is when that's what she wants to send.
    func writeText(to phone: String, name: String, body: String, location: Bool, visit thisVisit: Int) async {
        guard MFMessageComposeViewController.canSendText() else {
            couldNot("呢部電話發唔到短訊。", "這部電話發不了短訊。", en: "This iPhone can't send texts.", settings: false)
            return
        }
        var words = body
        if location {
            guard let here = await actions.here() else {
                guard visit == thisVisit else { return }
                couldNot("我搵唔到你喺邊。", "我找不到你在哪裡。", en: "Location isn't available. Allow it in Settings > Apps > 咩都得.")
                return
            }
            let place = try? await CLGeocoder().reverseGeocodeLocation(CLLocation(latitude: here.lat, longitude: here.lon)).first
            let street = [place?.name, place?.locality].compactMap { $0 }.joined(separator: ", ")
            words = "我喺呢度：" + (street.isEmpty ? "" : street + "\n") + String(format: "https://maps.apple.com/?ll=%.5f,%.5f&q=%@", here.lat, here.lon, "媽媽喺度".addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")
        }
        guard visit == thisVisit else { return }
        messageDraft = MessageDraft(phone: phone, name: name, body: words)
    }

    /// What a QR code said. A web link is shown first, never opened by itself: QR codes are a common trick.
    func scanned(_ words: String) {
        tool = nil
        beginTurn()
        speaker.stop()
        let text = words.trimmingCharacters(in: .whitespacesAndNewlines)
        if text.uppercased().hasPrefix("WIFI:") {
            func part(_ key: String) -> String {
                guard let range = text.range(of: key + ":") else { return "" }
                var out = "", escaped = false
                for ch in text[range.upperBound...] {
                    if escaped { out.append(ch); escaped = false } else if ch == "\\" { escaped = true } else if ch == ";" { break } else { out.append(ch) }
                }
                return out
            }
            let name = part("S"), password = part("P")
            UIPasteboard.general.string = password
            show("Wi-Fi：\(name)\n密码：\(password.isEmpty ? "（不用密码）" : password)\n\n密码已经复制好。去到 Wi-Fi 设置，按住密码格，选「粘贴」。",
                 en: "Wi-Fi \(name). The password is copied: in Wi-Fi settings, press and hold the password box, then Paste.",
                 buttons: [ReplyButton(label: "📶 去 Wi-Fi 设定", text: "連wifi", english: "Open Wi-Fi settings")])
            voice = spoken("呢個 Wi-Fi 叫 \(name)。密碼我幫你複製咗。去到 Wi-Fi 設定，撳住個密碼格，揀「貼上」就得。", "這個 Wi-Fi 叫 \(name)。密碼我幫你複製了。去到 Wi-Fi 設定，按住密碼格，選「貼上」就行。")
        } else if let link = URL(string: text), let host = link.host, ["http", "https"].contains(link.scheme?.lowercased() ?? "") {
            show("这个 QR code 是去：\n\(host)\n\n如果要你付钱或者输入密码，先问家人。",
                 en: "The QR code opens \(host). If it asks for money or a password, ask family first.",
                 buttons: [ReplyButton(label: "🌐 打开", text: "#qr " + link.absoluteString, english: "Open it"),
                           ReplyButton(label: "不用了", text: "唔使喇", english: "No thanks")])
            voice = spoken("呢個 QR code 係去一個網頁。要唔要打開？如果叫你俾錢或者打密碼，先問屋企人。", "這個 QR code 是去一個網頁。要不要打開？如果要你付錢或者輸入密碼，先問家人。")
        } else {
            show("QR code 上面写着：\n\(text)", en: "The QR code says: \(text)")
            voice = spoken("QR code 上面寫住：" + text, "QR code 上面寫著：" + text)
        }
        replied = true
        speak(voice) { AudioSession.release() }
    }

    /// Back from Messages.
    func textFinished(_ result: MessageComposeResult) {
        messageDraft = nil
        switch result {
        case .sent: tell("發咗喇。", "發出去了。", en: "Sent.")
        case .failed: tell("發唔到。再試多次啦。", "發不出去。請再試一次。", en: "The text didn't send.")
        default: tell("好,冇發。", "好，沒有發。", en: "Not sent.")
        }
        speak(voice) { AudioSession.release() }
    }
}

/// Apple's Messages screen with the number and the words filled in.
struct MessageComposer: UIViewControllerRepresentable {
    let draft: MessageDraft
    let done: (MessageComposeResult) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(done: done) }

    func makeUIViewController(context: Context) -> MFMessageComposeViewController {
        let screen = MFMessageComposeViewController()
        screen.recipients = [draft.phone]
        screen.body = draft.body
        screen.messageComposeDelegate = context.coordinator
        return screen
    }

    func updateUIViewController(_ screen: MFMessageComposeViewController, context: Context) {}

    final class Coordinator: NSObject, MFMessageComposeViewControllerDelegate {
        let done: (MessageComposeResult) -> Void
        init(done: @escaping (MessageComposeResult) -> Void) { self.done = done }
        func messageComposeViewController(_ controller: MFMessageComposeViewController, didFinishWith result: MessageComposeResult) {
            done(result)
        }
    }
}
