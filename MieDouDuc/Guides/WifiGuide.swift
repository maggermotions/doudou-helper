import SwiftUI
import UIKit

/// Joining a new Wi-Fi as an ordinary, editable guide. It is made once, the first time 做法 starts, from the same five
/// drawings the built-in Wi-Fi flow shows (WifiPicture) and the same five steps (rules-44-phone.js), so from then on it
/// is stored like any guide: edit its words, swap its photos, hide a step, or delete it. Deleting it does not bring it
/// back. The built-in flow stays as the 连 Wi-Fi row of the feature list.
enum WifiGuide {
    static let id = UUID(uuidString: "00000000-0000-0000-0000-0000000000B1") ?? UUID()
    private static let flag = "wifiGuideSeeded"

    static let steps: [(zh: String, en: String)] = [
        ("去主画面，按灰色齿轮「Settings」", "Go to the home screen and tap the grey gear, Settings."),
        ("按最上面的「Wi-Fi」", "Tap Wi-Fi at the top."),
        ("在「Networks」下面选 Wi-Fi 的名字。名字通常写在卡片、墙上或机器底部。", "Under Networks, pick the Wi-Fi name. It is usually on a card, on the wall or on the bottom of the router."),
        ("打密码，大小写要一样。打完按右上角「Join」。", "Type the password; capital and small letters must match. Then tap Join at the top right."),
        ("看完了。连好之后，名字旁边有个蓝色的勾，按左上角「‹ 咩都得」回来这里。", "Done. When it is connected there is a blue check by the name; tap ‹ 咩都得 at the top left to come back here.")
    ]

    /// The guide, or nil when it was made before or a drawing could not be made.
    @MainActor static func makeIfNeeded() -> Guide? {
        guard !UserDefaults.standard.bool(forKey: flag) else { return nil }
        var guide = Guide()
        guide.id = id
        guide.name = "连 Wi-Fi"
        guide.keywords = ["连 Wi-Fi", "新 Wi-Fi", "Wi-Fi"]
        for (index, line) in steps.enumerated() {
            guard let picture = render(step: index), let file = GuidePhotos.save(picture) else { return nil }
            var step = GuideStep(zh: line.zh, en: line.en, source: "typed-zh", original: line.zh, photos: [GuidePhoto(file: file)])
            if index == steps.count - 1 { step.opensSettings = true }          // the built-in flow's last-step button
            guide.steps.append(step)
        }
        UserDefaults.standard.set(true, forKey: flag)
        return guide
    }

    @MainActor private static func render(step: Int) -> UIImage? {
        let view = WifiPicture(step: step, english: false)
            .padding(D.Space.edge)
            .frame(width: 360)
            .background(Color.white)
        let renderer = ImageRenderer(content: view)
        renderer.scale = 3
        return renderer.uiImage
    }
}
