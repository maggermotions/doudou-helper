import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// His bubbles: white inside, with a fine gold line and a warm glow. After sunset both are pale purple.
struct GoldenGlow<Outline: Shape>: View {
    let shape: Outline
    var day: Color = .white          // the home bubble is light cream by day
    @Environment(\.evening) private var evening

    var body: some View {
        shape
            .fill(evening ? Color.white : day)
            .shadow(color: evening ? Color(hex: 0xCEBEF6).opacity(0.95) : Color(hex: 0xF2B85C).opacity(0.6), radius: evening ? 12 : 10, y: 1)  // one-off: DouDou's bubble glow
            .overlay { shape.stroke(LinearGradient(colors: evening ? [Color(hex: 0xDDD2F5), Color(hex: 0xCDBDEE)] : [Color(hex: 0xE3C384), Color(hex: 0xD3A355)], startPoint: .top, endPoint: .bottom), lineWidth: 1.5) }
    }
}

/// A golden bubble with a small tail pointing at the goat.
struct SpeechBubble<Content: View>: View {
    let tail: VerticalEdge?          // nil: on the left, toward 都都 beside it
    @ViewBuilder let content: Content

    var body: some View {
        content
            .multilineTextAlignment(.leading)
            .padding(.horizontal, D.Space.edge)
            .padding(.vertical, D.Space.inset)
            .background {
                if let tail { GoldenGlow(shape: BubbleShape(tail: tail)) } else { GoldenGlow(shape: SideBubble()) }
            }
            .padding(tail == .bottom ? .bottom : .top, tail == nil ? D.Space.inline : D.Space.inset)
    }
}

/// A rounded box with a curved tail on the left, level with his mouth. The tail reaches outside the box.
struct SideBubble: Shape {
    func path(in box: CGRect) -> Path {
        let left = box.minX
        // The tail sits level with his mouth, but must stay on the straight part of the wall: between the two corner arcs.
        // A short bubble (two lines of text) has less wall than a tall one, so the tail moves up with it and never crosses a corner.
        let gap: CGFloat = box.height >= 2 * D.Radius.bubble + 30 ? 24 : 14
        // A one-line bubble is lower than two corners: shrink the corners so the wall still has room for the tail (otherwise the shape bends).
        let r: CGFloat = min(D.Radius.bubble, max(8, (box.height - gap) / 2))
        let high = max(box.minY + r, min(box.minY + 38, box.maxY - r - gap)), low = high + gap
        var p = Path()
        p.move(to: CGPoint(x: left, y: low))
        p.addQuadCurve(to: CGPoint(x: left - 17, y: high + 13), control: CGPoint(x: left - 5, y: low - 2))
        p.addQuadCurve(to: CGPoint(x: left, y: high), control: CGPoint(x: left - 5, y: high + 10))
        p.addArc(tangent1End: CGPoint(x: left, y: box.minY), tangent2End: CGPoint(x: box.maxX, y: box.minY), radius: r)
        p.addArc(tangent1End: CGPoint(x: box.maxX, y: box.minY), tangent2End: CGPoint(x: box.maxX, y: box.maxY), radius: r)
        p.addArc(tangent1End: CGPoint(x: box.maxX, y: box.maxY), tangent2End: CGPoint(x: left, y: box.maxY), radius: r)
        p.addArc(tangent1End: CGPoint(x: left, y: box.maxY), tangent2End: CGPoint(x: left, y: low), radius: r)
        p.closeSubpath()
        return p
    }
}

struct BubbleShape: Shape {
    let tail: VerticalEdge

    func path(in box: CGRect) -> Path {
        let r: CGFloat = min(D.Radius.bubble, box.height / 2), up = tail == .top
        let x = up ? box.minX + 42 : box.midX        // middle of the tail
        var p = Path()
        p.move(to: CGPoint(x: box.minX + r, y: box.minY))
        if up {
            p.addLine(to: CGPoint(x: max(x - 12, box.minX + r), y: box.minY))
            p.addLine(to: CGPoint(x: x, y: box.minY - 14))
            p.addLine(to: CGPoint(x: x + 12, y: box.minY))
        }
        p.addArc(tangent1End: CGPoint(x: box.maxX, y: box.minY), tangent2End: CGPoint(x: box.maxX, y: box.maxY), radius: r)
        p.addArc(tangent1End: CGPoint(x: box.maxX, y: box.maxY), tangent2End: CGPoint(x: box.minX, y: box.maxY), radius: r)
        if !up {
            p.addLine(to: CGPoint(x: x + 12, y: box.maxY))
            p.addLine(to: CGPoint(x: x, y: box.maxY + 14))
            p.addLine(to: CGPoint(x: x - 12, y: box.maxY))
        }
        p.addArc(tangent1End: CGPoint(x: box.minX, y: box.maxY), tangent2End: CGPoint(x: box.minX, y: box.minY), radius: r)
        p.addArc(tangent1End: CGPoint(x: box.minX, y: box.minY), tangent2End: CGPoint(x: box.maxX, y: box.minY), radius: r)
        p.closeSubpath()
        return p
    }
}
