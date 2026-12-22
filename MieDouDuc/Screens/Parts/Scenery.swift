import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// The soft clouds behind every screen. After sunset, a purple sky with a moon.
struct CloudSky: View {
    var home = false             // the clouds around 都都 fit only the home screen
    var falling = ""
    var strength = 0.0           // the full picture, on the opening screen only

    @Environment(\.evening) private var evening

    var body: some View {
        LinearGradient(colors: evening ? [Color(hex: 0xC9C6EA), Color(hex: 0xEFE7F2)] : [Color.cream, Color(hex: 0xFFF7E6)], startPoint: .top, endPoint: .bottom)
            .overlay { if evening { night } }
            .overlay { if strength > 0 && !evening { Image("Clouds").resizable().scaledToFill().opacity(strength) } }
            .overlay { if strength == 0 && !evening { GeometryReader { box in clouds(box.size) } } }
            .overlay { if !falling.isEmpty { Falling(snow: falling == "snow").transition(.opacity) } }
            .animation(.easeInOut(duration: 0.8), value: falling)
            .clipped()
            .ignoresSafeArea()
            .accessibilityHidden(true)
    }

    /// The moon and clouds, softened so her words and buttons stand out. Fainter still behind his answers.
    private var night: some View {
        Image("NightSky").resizable().scaledToFill()
            .overlay {
                LinearGradient(colors: home || strength > 0 ? [Color(hex: 0xDED8F2).opacity(0.4), Color(hex: 0xF0EAF6).opacity(0.45)] : [Color(hex: 0xDED8F2).opacity(0.75), Color(hex: 0xF0EAF6).opacity(0.8)],
                               startPoint: .top, endPoint: .bottom)
            }
    }

    /// Only where nothing else is: beside the title, beside 都都 under his bubble, and below the big button.
    private func clouds(_ size: CGSize) -> some View {
        let tall = size.height / 852          // the places were measured on an iPhone 15
        return ZStack {
            if home {
            Image("CloudLeft").resizable().scaledToFit().frame(width: 92).position(x: 44, y: 143 * tall).opacity(0.55)
            Image("CloudSmall").resizable().scaledToFit().frame(width: 62).position(x: size.width - 122, y: 284 * tall).opacity(0.55)
            Image("CloudRight").resizable().scaledToFit().frame(width: 118).position(x: size.width - 57, y: 306 * tall).opacity(0.65)
            }
            Image("CloudSmall").resizable().scaledToFit().frame(width: 74).position(x: 62, y: 834 * tall).opacity(0.5)
            Image("CloudRight").resizable().scaledToFit().frame(width: 104).position(x: size.width - 48, y: 841 * tall).opacity(0.5)
        }
    }
}

/// Soft rain or snow behind everything. Drawn, not a picture, so it weighs nothing.
struct Falling: View {
    let snow: Bool
    @Environment(\.accessibilityReduceMotion) private var still

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: still)) { moment in
            let time = moment.date.timeIntervalSinceReferenceDate
            Canvas { sky, size in
                for index in 0..<(snow ? 36 : 44) { drop(index, time, size, &sky) }
            }
        }
        .accessibilityHidden(true)
    }

    /// A number from 0 to 1 that looks random.
    private func scatter(_ index: Int, _ seed: Double) -> Double {
        let big = abs(sin(Double(index + 1) * seed)) * 43758.5453
        return big - big.rounded(.down)
    }

    private func drop(_ index: Int, _ time: Double, _ size: CGSize, _ sky: inout GraphicsContext) {
        // Scattered, but the same for each drop every time.
        let one = scatter(index, 12.9898), two = scatter(index, 78.233), three = scatter(index, 37.719)
        let speed = snow ? 34 + 26 * two : 300 + 140 * two
        let tall = Double(size.height) + 60
        let y = (time * speed + three * tall).truncatingRemainder(dividingBy: tall) - 30
        var x = one * Double(size.width)
        if snow {
            x += sin(time * 0.8 + one * 6) * 14
            let wide = 5 + 6 * three
            let flake = Path(ellipseIn: CGRect(x: x, y: y, width: wide, height: wide))
            sky.fill(flake, with: .color(Color(hex: 0xA9C8E6).opacity(0.65)))
        } else {
            var line = Path()
            line.move(to: CGPoint(x: x, y: y))
            line.addLine(to: CGPoint(x: x - 3, y: y + 16))
            sky.stroke(line, with: .color(Color(hex: 0x7FA9D0).opacity(0.45)), style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
        }
    }
}

/// 都都 on his cloud while the app starts.
struct OpeningScreen: View {
    let english: Bool
    @Environment(\.accessibilityReduceMotion) private var still
    @Environment(\.evening) private var evening
    @State private var turning = false

    var body: some View {
        VStack(spacing: 0) {
            Spacer()
            Text("咩都得")
                .font(.system(size: 64, weight: .heavy))          // the opening screen's logo: art, not a text step
                .foregroundStyle(evening ? Color.deepRed : Color.ring)
            Text("都都助手 · 有求必应")
                .sized(D.Text.body, .semibold)
            if english { Text("DouDou, here to help").sized(D.Text.body) }
            Spacer()
            Image("GoatOnCloud")
                .resizable()
                .scaledToFit()
                .frame(maxWidth: 300, maxHeight: 350)
            Spacer()
            Text("随时随地，陪在您身边")
                .sized(D.Text.body, .semibold)
            if english { Text("Anytime, anywhere, by your side").sized(D.Text.body) }
            ZStack {
                Circle()
                    .trim(from: 0, to: 0.75)
                    .stroke(Color.gold, style: StrokeStyle(lineWidth: 3, lineCap: .round))
                    .rotationEffect(.degrees(turning ? 360 : 0))
                Image(systemName: "heart.fill").sized(D.Text.body).foregroundStyle(Color.gold)
            }
            .frame(width: 40, height: 40)
            .padding(.top, D.Space.inset)
            .padding(.bottom, D.Space.edge)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .foregroundStyle(Color.ink)
        .background { CloudSky(strength: 1) }
        .contentShape(Rectangle())
        .onAppear {
            guard !still else { return }
            withAnimation(.linear(duration: 1.2).repeatForever(autoreverses: false)) { turning = true }
        }
    }
}

/// Rolling hills. Each height is a share of the box, from left to right.
struct Hills: Shape {
    let heights: [CGFloat]

    func path(in box: CGRect) -> Path {
        var points: [CGPoint] = []
        for (index, height) in heights.enumerated() {
            let across = CGFloat(index) / CGFloat(max(1, heights.count - 1))
            points.append(CGPoint(x: box.minX + box.width * across, y: box.maxY - box.height * height))
        }
        guard let first = points.first, let last = points.last else { return Path() }
        var p = Path()
        p.move(to: CGPoint(x: box.minX, y: box.maxY))
        p.addLine(to: first)
        for index in 1..<points.count {
            let from = points[index - 1], to = points[index], middle = (from.x + to.x) / 2
            p.addCurve(to: to, control1: CGPoint(x: middle, y: from.y), control2: CGPoint(x: middle, y: to.y))
        }
        p.addLine(to: CGPoint(x: last.x, y: box.maxY))
        p.closeSubpath()
        return p
    }
}

/// Two puffs of cloud resting on the bottom edge, as one shape so the overlaps don't show.
struct SoftClouds: Shape {
    func path(in box: CGRect) -> Path {
        // middle (share of the width), size and how far it rises (share of the height)
        let puffs: [(CGFloat, CGFloat)] = [(0.02, 0.50), (0.14, 0.72), (0.27, 0.42), (0.62, 0.55), (0.76, 1.00), (0.91, 0.70)]
        var p = Path()
        for (x, rise) in puffs {
            let radius = box.height * 0.5
            p.addEllipse(in: CGRect(x: box.minX + box.width * x - radius, y: box.maxY - box.height * rise, width: radius * 2, height: radius * 2))
        }
        return p
    }
}
