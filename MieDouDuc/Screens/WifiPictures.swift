import SwiftUI

/// A little drawing of the iPhone screen for each step of joining a Wi-Fi, with a red ring where she presses.
/// These are drawings, not photos of her phone, so the words may differ a little from what her iPhone says.
struct WifiPicture: View {
    static let stepCount = 5      // the steps in rules-44-phone.js; the screen counts with this
    let step: Int          // 0...4, the same order as the steps in rules-44-phone.js
    private var shot: Int { [1, 2, 3, 4, 5][min(4, max(0, step))] }      // which drawing goes with it
    let english: Bool

    private let screen = Color(hex: 0xF2F2F7)

    var body: some View {
        VStack(spacing: D.Space.gap) {
            VStack(spacing: 0) {
                bar
                content.padding(D.Space.inset).frame(maxWidth: .infinity, minHeight: 150, alignment: .topLeading)
            }
            .background(screen, in: RoundedRectangle(cornerRadius: 22))
            .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(Color.ink.opacity(0.35), lineWidth: 3))
            .clipShape(RoundedRectangle(cornerRadius: 22))
            if shot == 5 { openSettings }
            Text("图画，只作参考").sized(15).foregroundStyle(Color.ink.opacity(0.7))
        }
        .padding(.top, D.Space.gap)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("第 \(step + 1) 步的图画")
    }

    // MARK: the top of the screen

    @ViewBuilder private var bar: some View {
        switch shot {
        case 1: nav(back: "Settings", title: "咩都得", ring: true)
        case 3: nav(back: "Settings", title: "Wi-Fi", ring: false)
        case 4: HStack {
            Text("Cancel").sized(17).foregroundStyle(.blue)
            Spacer()
            Text("Enter Password").sized(17, .bold)
            Spacer()
            Text("Join").sized(17, .bold).foregroundStyle(.blue).padding(.horizontal, D.Space.gap).padding(.vertical, D.Space.inline).modifier(Ring(on: true))
        }
        .padding(D.Space.inset).background { Rectangle().fill(Color.white) }
        case 5: HStack {
            HStack(spacing: D.Space.inline) { Image(systemName: "chevron.left").sized(15, .bold); Text("咩都得").sized(15, .bold) }
                .foregroundStyle(.white).padding(.horizontal, D.Space.inset).padding(.vertical, D.Space.inline)
                .background(Color.blue, in: Capsule()).modifier(Ring(on: true))
            Spacer()
            Text("Wi-Fi").sized(17, .bold)
            Spacer()
        }
        .padding(D.Space.inset).background { Rectangle().fill(Color.white) }
        default: HStack { Text(shot == 0 ? "咩都得" : "Settings").sized(17, .bold); Spacer() }.padding(D.Space.inset).background { Rectangle().fill(Color.white) }
        }
    }

    private func nav(back: String, title: String, ring: Bool) -> some View {
        HStack {
            HStack(spacing: D.Space.line) { Image(systemName: "chevron.left").sized(17, .bold); Text(back).sized(17) }
                .foregroundStyle(.blue).padding(.horizontal, D.Space.gap).padding(.vertical, D.Space.inline).modifier(Ring(on: ring))
            Spacer()
            Text(title).sized(17, .bold)
            Spacer()
            Color.clear.frame(width: 70, height: 1)
        }
        .padding(D.Space.inset).background { Rectangle().fill(Color.white) }
    }

    // MARK: the middle

    @ViewBuilder private var content: some View {
        switch shot {
        case 1:
            list([("Notifications", false), ("Camera", false), ("Microphone", false)])
        case 2:
            list([("Wi-Fi", true), ("Bluetooth", false), ("Cellular", false)], first: "wifi")
        case 3:
            VStack(alignment: .leading, spacing: D.Space.gap) {
                row("Wi-Fi", trailing: AnyView(Capsule().fill(Color.green).frame(width: 46, height: 28)), icon: nil, ring: false)
                Text("Networks").sized(15).foregroundStyle(Color.ink.opacity(0.7))
                row("Home-5G", trailing: AnyView(Image(systemName: "wifi").sized(17)), icon: nil, ring: false)
                row("Cafe_Guest", trailing: AnyView(Image(systemName: "wifi").sized(17)), icon: nil, ring: true)
            }
        case 4:
            VStack(alignment: .leading, spacing: D.Space.gap) {
                Text("Password for “Cafe_Guest”").sized(17, .semibold)
                HStack { Image(systemName: "lock.fill").sized(17); Text("• • • • • • • •").sized(20, .bold); Spacer() }
                    .padding(D.Space.inset).background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            }
        default:
            VStack(alignment: .leading, spacing: D.Space.gap) {
                row("Cafe_Guest", trailing: AnyView(Image(systemName: "wifi").sized(17)), icon: "checkmark", ring: true)
                row("Home-5G", trailing: AnyView(Image(systemName: "wifi").sized(17)), icon: nil, ring: false)
            }
        }
    }

    /// The same button as the real one under his answer: porcelain paper, red gear in a pink circle, "Open Settings" in bold.
    private var openSettings: some View {
        HStack(spacing: D.Space.gap) {
            Image(systemName: "gearshape.fill").font(.system(size: 20 * 0.53 + 9, weight: .bold)).foregroundStyle(Color(hex: 0xB5342B))
                .frame(width: 44, height: 44).background(Color(hex: 0xF9D5CB), in: Circle())
            Text("Open Settings").sized(20, .bold).foregroundStyle(Color.ink)
        }
        .frame(maxWidth: .infinity, minHeight: D.Tap.button)
        .background { ButtonPaper(rank: .normal) }
        .modifier(Ring(on: true))
        .padding(.horizontal, D.Space.inline)
    }

    private func list(_ rows: [(String, Bool)], first: String = "") -> some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            ForEach(rows.indices, id: \.self) { i in
                row(rows[i].0, trailing: AnyView(Image(systemName: "chevron.right").sized(15).foregroundStyle(Color.ink.opacity(0.4))), icon: first == "wifi" && i == 0 ? "wifi" : nil, ring: rows[i].1)
            }
        }
    }

    private func row(_ words: String, trailing: AnyView, icon: String?, ring: Bool) -> some View {
        HStack(spacing: D.Space.gap) {
            if let icon { Image(systemName: icon).sized(17, .bold).foregroundStyle(.blue) }
            Text(words).sized(17, .semibold)
            Spacer()
            trailing
        }
        .padding(.horizontal, D.Space.inset).frame(minHeight: D.Tap.min)
        .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
        .modifier(Ring(on: ring))
    }

    /// The red ring that says "press here".
    private struct Ring: ViewModifier {
        let on: Bool
        func body(content: Content) -> some View {
            content.overlay { if on { RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(Color.ring, lineWidth: 4).padding(-3) } }
        }
    }
}
