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
            .background(screen, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.ink.opacity(0.35), lineWidth: 3))
            .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
            Text("图画，只作参考").sized(D.Text.small).foregroundStyle(D.quietInk)
        }
        .padding(.top, D.Space.gap)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("第 \(step + 1) 步的图画")
    }

    // MARK: the top of the screen

    @ViewBuilder private var bar: some View {
        switch shot {
        case 1: HStack { Text("主画面").sized(D.Text.note, .semibold); Spacer() }.padding(D.Space.inset).background { Rectangle().fill(Color.white) }
        case 3: nav(back: "Settings", title: "Wi-Fi", ring: false)
        case 4: HStack {
            Text("Cancel").sized(D.Text.body).foregroundStyle(.blue)
            Spacer()
            Text("Enter Password").sized(D.Text.note, .semibold)
            Spacer()
            Text("Join").sized(D.Text.note, .semibold).foregroundStyle(.blue).padding(.horizontal, D.Space.gap).padding(.vertical, D.Space.inline).modifier(Ring(on: true))
        }
        .padding(D.Space.inset).background { Rectangle().fill(Color.white) }
        case 5: HStack {
            HStack(spacing: D.Space.inline) { Image(systemName: "chevron.left").sized(D.Icon.small, .bold); Text("咩都得").sized(15, .semibold) }
                .foregroundStyle(.white).padding(.horizontal, D.Space.inset).padding(.vertical, D.Space.inline)
                .background(Color.blue, in: Capsule()).modifier(Ring(on: true))
            Spacer()
            Text("Wi-Fi").sized(D.Text.note, .semibold)
            Spacer()
        }
        .padding(D.Space.inset).background { Rectangle().fill(Color.white) }
        default: HStack { Text(shot == 0 ? "咩都得" : "Settings").sized(D.Text.note, .semibold); Spacer() }.padding(D.Space.inset).background { Rectangle().fill(Color.white) }
        }
    }

    private func nav(back: String, title: String, ring: Bool) -> some View {
        HStack {
            HStack(spacing: D.Space.line) { Image(systemName: "chevron.left").sized(D.Text.body, .bold); Text(back).sized(D.Text.body) }
                .foregroundStyle(.blue).padding(.horizontal, D.Space.gap).padding(.vertical, D.Space.inline).modifier(Ring(on: ring))
            Spacer()
            Text(title).sized(D.Text.note, .semibold)
            Spacer()
            Color.clear.frame(width: 70, height: 1)
        }
        .padding(D.Space.inset).background { Rectangle().fill(Color.white) }
    }

    // MARK: the middle

    @ViewBuilder private var content: some View {
        switch shot {
        case 1:
            homeScreen
        case 2:
            list([("Wi-Fi", true), ("Bluetooth", false), ("Cellular", false)], first: "wifi")
        case 3:
            VStack(alignment: .leading, spacing: D.Space.gap) {
                row("Wi-Fi", trailing: AnyView(Capsule().fill(Color.green).frame(width: 46, height: 28)), icon: nil, ring: false)
                Text("Networks").sized(D.Text.small).foregroundStyle(Color.ink.opacity(0.7))
                row("Home-5G", trailing: AnyView(Image(systemName: "wifi").sized(D.Text.body)), icon: nil, ring: false)
                row("Cafe_Guest", trailing: AnyView(Image(systemName: "wifi").sized(D.Text.body)), icon: nil, ring: true)
            }
        case 4:
            VStack(alignment: .leading, spacing: D.Space.gap) {
                Text("Password for “Cafe_Guest”").sized(D.Text.note, .semibold)
                HStack { Image(systemName: "lock.fill").sized(D.Text.body); Text("• • • • • • • •").sized(D.Text.body, .semibold); Spacer() }
                    .padding(D.Space.inset).background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            }
        default:
            VStack(alignment: .leading, spacing: D.Space.gap) {
                row("Cafe_Guest", trailing: AnyView(Image(systemName: "wifi").sized(D.Text.body)), icon: "checkmark", ring: true)
                row("Home-5G", trailing: AnyView(Image(systemName: "wifi").sized(D.Text.body)), icon: nil, ring: false)
            }
        }
    }

    /// Step 1: the iPhone's home screen. Only the grey gear is sharp and ringed; the other apps are soft blurs so nothing else competes.
    private var homeScreen: some View {
        HStack(spacing: D.Space.inset) {
            ForEach(0..<2, id: \.self) { _ in blurredApp }
            VStack(spacing: D.Space.line) {
                Image(systemName: "gearshape.fill").font(.system(size: 34, weight: .semibold)).foregroundStyle(.white)          // drawing of the iOS Settings icon
                    .frame(width: 60, height: 60)
                    .background(LinearGradient(colors: [Color(hex: 0xA9ADB4), Color(hex: 0x7D818A)], startPoint: .top, endPoint: .bottom), in: RoundedRectangle(cornerRadius: D.Radius.box))
                    .modifier(Ring(on: true))
                Text("Settings").sized(15, .semibold)
            }
            blurredApp
        }
        .frame(maxWidth: .infinity)
        .padding(.top, D.Space.gap)
    }

    private var blurredApp: some View {
        RoundedRectangle(cornerRadius: 14).fill(Color.ink.opacity(0.25))          // blur blob: a drawing of an app icon, not a box
            .frame(width: 60, height: 60).blur(radius: 6).padding(.bottom, 22)
    }

    private func list(_ rows: [(String, Bool)], first: String = "") -> some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            ForEach(rows.indices, id: \.self) { i in
                row(rows[i].0, trailing: AnyView(Image(systemName: "chevron.right").sized(D.Icon.small).foregroundStyle(Color.ink.opacity(0.4))), icon: first == "wifi" && i == 0 ? "wifi" : nil, ring: rows[i].1)
            }
        }
    }

    private func row(_ words: String, trailing: AnyView, icon: String?, ring: Bool) -> some View {
        HStack(spacing: D.Space.gap) {
            if let icon { Image(systemName: icon).sized(D.Text.body, .bold).foregroundStyle(.blue) }
            Text(words).sized(D.Text.note, .semibold)
            Spacer()
            trailing
        }
        .padding(.horizontal, D.Space.inset).frame(minHeight: D.Tap.min)
        .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
        .modifier(Ring(on: ring))
    }

    /// The ring that says "press here": jade, because she presses it (red is a short fixed list).
    private struct Ring: ViewModifier {
        let on: Bool
        func body(content: Content) -> some View {
            content.overlay { if on { RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(Color.jade, lineWidth: 4).padding(-3) } }
        }
    }
}
